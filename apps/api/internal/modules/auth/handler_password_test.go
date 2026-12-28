package auth_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/auth"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
)

func TestPostAuthChangePassword_RejectsConcurrentSessionVersionBump(t *testing.T) {
	rec := newActiveOperatorRecord(t, "SecretPass123!")
	rec.SessionVersion = 2
	store := &stubStaffReader{
		byEmail: map[string]auth.StaffRecord{rec.Email: rec},
		byID:    map[string]auth.StaffRecord{rec.ID: rec},
	}
	changer := &concurrentBumpChanger{store: store, simulateAdminBump: true}

	sm := scs.New()
	sm.Lifetime = 720 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	verifier := platformauth.NewArgon2idHasher()
	svc := auth.NewService(store, verifier, auth.WithPasswordChanger(changer))
	handler := auth.NewHandler(svc, sm, auth.WithSessionLifetime(24*time.Hour))
	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer:   &testStrictServer{handler: handler},
	})

	loginRec := postLogin(router, map[string]any{
		"email":    rec.Email,
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	body, err := json.Marshal(map[string]any{
		"currentPassword": "SecretPass123!",
		"newPassword":     "NewStrongPass456!",
	})
	require.NoError(t, err)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/change-password", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.AddCookie(sessionCookie)
	changeRec := httptest.NewRecorder()
	router.ServeHTTP(changeRec, req)

	assert.True(t, changer.called)
	assert.Equal(t, 2, changer.expectedVersion)
	require.Equal(t, http.StatusUnauthorized, changeRec.Code)
	assert.Equal(t, http.StatusUnauthorized, getMe(router, sessionCookie).Code)
}

func TestAuthTempPasswordExpiry_ReturnsSpecificMessageOnMeAndChangePassword(t *testing.T) {
	currentTime := time.Date(2026, 12, 23, 9, 0, 0, 0, time.UTC)
	expiresAt := currentTime.Add(10 * time.Minute)
	rec := newActiveOperatorRecord(t, "TempPass123!")
	rec.MustChangePassword = true
	rec.TempPasswordExpiresAt = &expiresAt

	router, _, _ := newTestRouterWithClock(t, func() time.Time { return currentTime }, rec)

	loginRec := postLogin(router, map[string]any{
		"email":    rec.Email,
		"password": "TempPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	currentTime = expiresAt.Add(1 * time.Second)

	changeBody, err := json.Marshal(map[string]any{"newPassword": "BrandNewPass123!"})
	require.NoError(t, err)
	changeReq := httptest.NewRequest(http.MethodPost, "/api/v1/auth/change-password", bytes.NewReader(changeBody))
	changeReq.Header.Set("Content-Type", "application/json")
	changeReq.AddCookie(sessionCookie)
	changeRec := httptest.NewRecorder()
	router.ServeHTTP(changeRec, changeReq)
	require.Equal(t, http.StatusUnauthorized, changeRec.Code)
	assert.Contains(t, changeRec.Body.String(), "Temporary password has expired")

	currentTime = time.Date(2026, 12, 23, 9, 0, 0, 0, time.UTC)
	loginRec2 := postLogin(router, map[string]any{
		"email":    rec.Email,
		"password": "TempPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec2.Code)
	sessionCookie2 := loginRec2.Result().Cookies()[0]

	currentTime = expiresAt.Add(1 * time.Second)
	meRec := getMe(router, sessionCookie2)
	require.Equal(t, http.StatusUnauthorized, meRec.Code)
	assert.Contains(t, meRec.Body.String(), "Temporary password has expired")
}

func TestAuthChangePassword_RotatesSessionToken(t *testing.T) {
	rec := newActiveOperatorRecord(t, "SecretPass123!")
	rec.SessionVersion = 1
	store := &stubStaffReader{
		byEmail: map[string]auth.StaffRecord{rec.Email: rec},
		byID:    map[string]auth.StaffRecord{rec.ID: rec},
	}
	changer := &concurrentBumpChanger{store: store}

	sm := scs.New()
	sm.Lifetime = 720 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	verifier := platformauth.NewArgon2idHasher()
	svc := auth.NewService(store, verifier, auth.WithPasswordChanger(changer))
	handler := auth.NewHandler(svc, sm, auth.WithSessionLifetime(24*time.Hour))
	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer:   &testStrictServer{handler: handler},
	})

	loginRec := postLogin(router, map[string]any{
		"email":    rec.Email,
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	require.NotEmpty(t, loginRec.Result().Cookies())
	oldCookie := loginRec.Result().Cookies()[0]

	body, err := json.Marshal(map[string]any{
		"currentPassword": "SecretPass123!",
		"newPassword":     "NewStrongPass456!",
	})
	require.NoError(t, err)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/change-password", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.AddCookie(oldCookie)
	changeRec := httptest.NewRecorder()
	router.ServeHTTP(changeRec, req)

	require.Equal(t, http.StatusOK, changeRec.Code)
	require.NotEmpty(t, changeRec.Result().Cookies())
	newCookie := changeRec.Result().Cookies()[0]
	assert.NotEqual(t, oldCookie.Value, newCookie.Value, "password change must rotate the session token")
	assert.Equal(t, http.StatusUnauthorized, getMe(router, oldCookie).Code, "pre-change session token must no longer be valid")
	assert.Equal(t, http.StatusOK, getMe(router, newCookie).Code, "rotated session token must remain authenticated")
}
