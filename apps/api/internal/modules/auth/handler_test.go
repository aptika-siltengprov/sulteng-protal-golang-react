package auth_test

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
)

func TestPostAuthLogin_Success(t *testing.T) {
	router, _ := newTestRouter(t, newActiveOperatorRecord(t, "SecretPass123!"))

	rec := postLogin(router, map[string]any{
		"email":    "  OPERATOR@gov.local  ",
		"password": "SecretPass123!",
	})

	require.Equal(t, http.StatusOK, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), "application/json")

	var body openapi.StaffMember
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "11111111-1111-1111-1111-111111111111", body.Id.String())
	assert.Equal(t, openapi.StaffMember{
		Id:          body.Id,
		Email:       "operator@gov.local",
		DisplayName: "Ada Lovelace",
		Roles:       []string{"operator"},
	}, body)

	cookies := rec.Result().Cookies()
	require.NotEmpty(t, cookies)
	sessionCookie := cookies[0]
	assert.Equal(t, "gov_session", sessionCookie.Name)
	assert.True(t, sessionCookie.HttpOnly)
	assert.Equal(t, http.SameSiteLaxMode, sessionCookie.SameSite)
}

func TestPostAuthLogin_RenewsSessionToken(t *testing.T) {
	router, sm := newTestRouter(t, newActiveOperatorRecord(t, "SecretPass123!"))

	seedHandler := sm.LoadAndSave(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		sm.Put(r.Context(), "preexisting", "value")
		w.WriteHeader(http.StatusOK)
	}))
	seedRec := httptest.NewRecorder()
	seedHandler.ServeHTTP(seedRec, httptest.NewRequest(http.MethodGet, "/", nil))
	require.NotEmpty(t, seedRec.Result().Cookies())
	oldCookie := seedRec.Result().Cookies()[0]

	rec := postLogin(router, map[string]any{
		"email":    "operator@gov.local",
		"password": "SecretPass123!",
	}, oldCookie)

	require.Equal(t, http.StatusOK, rec.Code)
	require.NotEmpty(t, rec.Result().Cookies())
	newCookie := rec.Result().Cookies()[0]
	assert.NotEqual(t, oldCookie.Value, newCookie.Value)
}

func TestPostAuthLogin_InvalidCredentialsIdentical401(t *testing.T) {
	hasher := platformauth.NewArgon2idHasher()
	hash, err := hasher.Hash("SecretPass123!")
	require.NoError(t, err)

	router, _ := newTestRouter(t,
		auth.StaffRecord{
			ID:           "11111111-1111-1111-1111-111111111111",
			Email:        "active@gov.local",
			DisplayName:  "Active Staff",
			PasswordHash: &hash,
			IsActive:     true,
			Roles:        []string{"editor"},
		},
		auth.StaffRecord{
			ID:           "22222222-2222-2222-2222-222222222222",
			Email:        "inactive@gov.local",
			DisplayName:  "Inactive Staff",
			PasswordHash: &hash,
			IsActive:     false,
			Roles:        []string{"editor"},
		},
	)

	cases := []struct {
		name     string
		email    string
		password string
	}{
		{name: "unknown email", email: "nobody@gov.local", password: "SecretPass123!"},
		{name: "wrong password", email: "active@gov.local", password: "wrong"},
		{name: "inactive staff member", email: "inactive@gov.local", password: "SecretPass123!"},
	}

	var firstProblem openapi.ProblemDetails
	for i, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := postLogin(router, map[string]any{
				"email":    tc.email,
				"password": tc.password,
			})
			require.Equal(t, http.StatusUnauthorized, rec.Code)
			assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

			var problem openapi.ProblemDetails
			require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &problem))
			assert.Equal(t, int32(401), problem.Status)
			require.NotNil(t, problem.Detail)
			assert.Equal(t, "Invalid email or password.", *problem.Detail)

			if i == 0 {
				firstProblem = problem
			} else {
				assert.Equal(t, firstProblem, problem)
			}
		})
	}
}

func TestPostAuthLogin_ValidationError422(t *testing.T) {
	router, _ := newTestRouter(t)

	for _, tc := range []struct {
		name string
		body map[string]any
	}{
		{name: "empty email", body: map[string]any{"email": "   ", "password": "secret"}},
		{name: "malformed email", body: map[string]any{"email": "not-an-email", "password": "secret"}},
		{name: "display name email", body: map[string]any{"email": "Alice <alice@gov.local>", "password": "secret"}},
		{name: "empty password", body: map[string]any{"email": "staff@gov.local", "password": ""}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			rec := postLogin(router, tc.body)
			require.Equal(t, http.StatusUnprocessableEntity, rec.Code)
			assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

			var problem openapi.ProblemDetails
			require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &problem))
			assert.Equal(t, int32(422), problem.Status)
		})
	}
}

func TestGetAuthMe_Unauthenticated401(t *testing.T) {
	router, _ := newTestRouter(t)

	rec := getMe(router)
	require.Equal(t, http.StatusUnauthorized, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	var problem openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &problem))
	assert.Equal(t, int32(401), problem.Status)
}

func TestGetAuthMe_ActiveSignedInStaffMember200(t *testing.T) {
	hasher := platformauth.NewArgon2idHasher()
	hash, err := hasher.Hash("SecretPass123!")
	require.NoError(t, err)

	router, _ := newTestRouter(t, auth.StaffRecord{
		ID:           "11111111-1111-1111-1111-111111111111",
		Email:        "operator@gov.local",
		DisplayName:  "Ada Lovelace",
		PasswordHash: &hash,
		IsActive:     true,
		Roles:        []string{"operator", "editor"},
	})

	loginRec := postLogin(router, map[string]any{
		"email":    "operator@gov.local",
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	require.NotEmpty(t, loginRec.Result().Cookies())
	sessionCookie := loginRec.Result().Cookies()[0]

	rec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), "application/json")

	var body openapi.StaffMember
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, "11111111-1111-1111-1111-111111111111", body.Id.String())
	assert.Equal(t, openapi_types.Email("operator@gov.local"), body.Email)
	assert.Equal(t, "Ada Lovelace", body.DisplayName)
	assert.Equal(t, []string{"operator", "editor"}, body.Roles)
}

func TestGetAuthMe_DeactivatedAfterLoginDestroysSession(t *testing.T) {
	staffRecord := newActiveOperatorRecord(t, "SecretPass123!")
	staffID := staffRecord.ID
	router, _, store := newTestRouterWithStore(t, staffRecord)

	loginRec := postLogin(router, map[string]any{
		"email":    "operator@gov.local",
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	rec := store.byID[staffID]
	rec.IsActive = false
	store.byID[staffID] = rec

	deactivatedRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, deactivatedRec.Code)
	assert.Contains(t, deactivatedRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	rec.IsActive = true
	store.byID[staffID] = rec

	afterReactivateRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, afterReactivateRec.Code)
}

func TestGetAuthMe_DeletedAfterLoginDestroysSession(t *testing.T) {
	staffRecord := newActiveOperatorRecord(t, "SecretPass123!")
	staffID := staffRecord.ID
	router, _, store := newTestRouterWithStore(t, staffRecord)

	loginRec := postLogin(router, map[string]any{
		"email":    "operator@gov.local",
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	delete(store.byID, staffID)

	deletedRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, deletedRec.Code)
	assert.Contains(t, deletedRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	store.byID[staffID] = staffRecord

	afterRestoreRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, afterRestoreRec.Code)
}

func TestPostAuthLogout_DestroysSession204(t *testing.T) {
	router, _ := newTestRouter(t, newActiveOperatorRecord(t, "SecretPass123!"))

	loginRec := postLogin(router, map[string]any{
		"email":    "operator@gov.local",
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	logoutRec := postLogout(router, sessionCookie)
	require.Equal(t, http.StatusNoContent, logoutRec.Code)

	meRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, meRec.Code)
}

func TestPostAuthLogin_StayLoggedInFalseIssuesSessionCookie(t *testing.T) {
	router, _ := newTestRouter(t, newActiveOperatorRecord(t, "SecretPass123!"))

	rec := postLogin(router, map[string]any{
		"email":        "operator@gov.local",
		"password":     "SecretPass123!",
		"stayLoggedIn": false,
	})

	require.Equal(t, http.StatusOK, rec.Code)
	cookies := rec.Result().Cookies()
	require.NotEmpty(t, cookies)
	sessionCookie := cookies[0]
	assert.Equal(t, "gov_session", sessionCookie.Name)
	assert.True(t, sessionCookie.HttpOnly)
	assert.Equal(t, http.SameSiteLaxMode, sessionCookie.SameSite)
	assert.Equal(t, 0, sessionCookie.MaxAge)
	assert.True(t, sessionCookie.Expires.IsZero())
	assert.NotContains(t, rec.Header().Get("Set-Cookie"), "Max-Age")
	assert.NotContains(t, rec.Header().Get("Set-Cookie"), "Expires")
}

func TestPostAuthLogin_StayLoggedInTrueIssuesPersistentCookie(t *testing.T) {
	router, _ := newTestRouter(t, newActiveOperatorRecord(t, "SecretPass123!"))

	rec := postLogin(router, map[string]any{
		"email":        "operator@gov.local",
		"password":     "SecretPass123!",
		"stayLoggedIn": true,
	})

	require.Equal(t, http.StatusOK, rec.Code)
	cookies := rec.Result().Cookies()
	require.NotEmpty(t, cookies)
	sessionCookie := cookies[0]
	assert.Equal(t, "gov_session", sessionCookie.Name)
	assert.True(t, sessionCookie.HttpOnly)
	assert.Equal(t, http.SameSiteLaxMode, sessionCookie.SameSite)

	expectedMin := 719 * time.Hour
	expectedMax := 721 * time.Hour
	remaining := time.Until(sessionCookie.Expires)
	assert.GreaterOrEqual(t, remaining, expectedMin)
	assert.LessOrEqual(t, remaining, expectedMax)
	assert.GreaterOrEqual(t, sessionCookie.MaxAge, int(expectedMin.Seconds()))
	assert.LessOrEqual(t, sessionCookie.MaxAge, int(expectedMax.Seconds()))
}

func TestGetAuthMe_NonPersistentSessionEnforces24HourServerCap(t *testing.T) {
	currentTime := time.Date(2026, 12, 23, 9, 0, 0, 0, time.UTC)
	router, _, _ := newTestRouterWithClock(t, func() time.Time { return currentTime }, newActiveOperatorRecord(t, "SecretPass123!"))

	loginRec := postLogin(router, map[string]any{
		"email":        "operator@gov.local",
		"password":     "SecretPass123!",
		"stayLoggedIn": false,
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	currentTime = currentTime.Add(23*time.Hour + 59*time.Minute)
	beforeCapRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusOK, beforeCapRec.Code)

	currentTime = currentTime.Add(2 * time.Minute)
	afterCapRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, afterCapRec.Code)
	assert.Contains(t, afterCapRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	currentTime = time.Date(2026, 12, 23, 10, 0, 0, 0, time.UTC)
	afterDestroyRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusUnauthorized, afterDestroyRec.Code)
}

func TestGetAuthMe_PersistentSessionLivesPast24Hours(t *testing.T) {
	currentTime := time.Date(2026, 12, 23, 9, 0, 0, 0, time.UTC)
	router, _, _ := newTestRouterWithClock(t, func() time.Time { return currentTime }, newActiveOperatorRecord(t, "SecretPass123!"))

	loginRec := postLogin(router, map[string]any{
		"email":        "operator@gov.local",
		"password":     "SecretPass123!",
		"stayLoggedIn": true,
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	sessionCookie := loginRec.Result().Cookies()[0]

	currentTime = currentTime.Add(48 * time.Hour)
	meRec := getMe(router, sessionCookie)
	require.Equal(t, http.StatusOK, meRec.Code)
}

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

func TestAuthLogin_UpdateLastLoginErrorDoesNotIssueSessionCookie(t *testing.T) {
	rec := newActiveOperatorRecord(t, "SecretPass123!")
	store := &stubStaffReader{
		byEmail: map[string]auth.StaffRecord{rec.Email: rec},
		byID:    map[string]auth.StaffRecord{rec.ID: rec},
	}

	sm := scs.New()
	sm.Lifetime = 720 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	verifier := platformauth.NewArgon2idHasher()
	svc := auth.NewService(store, verifier)
	handler := auth.NewHandler(
		svc,
		sm,
		auth.WithSessionLifetime(24*time.Hour),
		auth.WithLoginRecorder(failingLoginRecorder{err: errors.New("db unavailable")}),
	)
	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer:   &testStrictServer{handler: handler},
	})

	loginRec := postLogin(router, map[string]any{
		"email":    rec.Email,
		"password": "SecretPass123!",
	})
	require.Equal(t, http.StatusInternalServerError, loginRec.Code)
	assert.Empty(t, loginRec.Result().Cookies(), "failed login must not issue a session cookie")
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
