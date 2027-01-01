package staff_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/staff"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

type clockFixture struct {
	now time.Time
}

func (c *clockFixture) Now() time.Time {
	return c.now
}

func (c *clockFixture) Advance(d time.Duration) {
	c.now = c.now.Add(d)
}

func setupPasswordSecurityServer(t *testing.T) (http.Handler, *clockFixture, *staff.Repository, func(email, password, role string) (staff.StaffMember, *http.Cookie)) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	clock := &clockFixture{now: time.Date(2026, 12, 24, 12, 0, 0, 0, time.UTC)}
	repo := staff.NewRepository(tx)
	hasher := platformauth.NewArgon2idHasher()
	adapter := authRepoAdapter{repo: repo}

	sm := scs.New()
	sm.Lifetime = 720 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	staffSvc := staff.NewService(repo, staff.WithPasswordHasher(hasher), staff.WithServiceClock(clock.Now))
	authSvc := auth.NewService(adapter, hasher, auth.WithPasswordHasher(hasher), auth.WithPasswordChanger(adapter), auth.WithServiceClock(clock.Now))
	authHandler := auth.NewHandler(authSvc, sm, auth.WithClock(clock.Now), auth.WithLoginRecorder(adapter))
	staffHandler := staff.NewHandler(staffSvc, sm, platformauth.NewSessionAuthenticator(staffIdentityAdapter{repo: repo}), staff.WithClock(clock.Now))

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer: &composedServer{
			authHandler:  authHandler,
			staffHandler: staffHandler,
		},
	})

	seedAndLogin := func(email, password, role string) (staff.StaffMember, *http.Cookie) {
		hash, err := hasher.Hash(password)
		require.NoError(t, err)
		member, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
			Email:        email,
			DisplayName:  "Seed " + role,
			PasswordHash: &hash,
			IsActive:     true,
			RoleName:     role,
		})
		require.NoError(t, err)

		rec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
			"email":    email,
			"password": password,
		})
		require.Equal(t, http.StatusOK, rec.Code)
		require.NotEmpty(t, rec.Result().Cookies())
		return member, rec.Result().Cookies()[0]
	}

	return router, clock, repo, seedAndLogin
}

func TestPasswordPolicyBoundaries_Create(t *testing.T) {
	router, _, _, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("policy-%d", time.Now().UnixNano())
	_, adminCookie := seedAndLogin(tag+"-admin@gov.local", "AdminPass123", staff.RoleAdministrator)

	cases := []struct {
		name     string
		password string
		wantCode int
	}{
		{name: "7 chars rejected", password: "Ab1cdef", wantCode: http.StatusUnprocessableEntity},
		{name: "8 chars valid no symbol", password: "Ab1cdefg", wantCode: http.StatusCreated},
		{name: "11 chars valid", password: "Ab1cdefghij", wantCode: http.StatusCreated},
		{name: "12 chars without symbol valid", password: "Ab1cdefghijk", wantCode: http.StatusCreated},
		{name: "12 chars with symbol valid", password: "Ab1cdefghij!", wantCode: http.StatusCreated},
		{name: "missing uppercase rejected", password: "abcdefg1", wantCode: http.StatusUnprocessableEntity},
		{name: "missing lowercase rejected", password: "ABCDEFG1", wantCode: http.StatusUnprocessableEntity},
		{name: "missing digit rejected", password: "Abcdefgh", wantCode: http.StatusUnprocessableEntity},
	}

	for i, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
				"displayName":       "Policy User",
				"email":             fmt.Sprintf("%s-u%d@gov.local", tag, i),
				"roles":             []string{staff.RoleEditor},
				"temporaryPassword": tc.password,
			}, adminCookie)
			assert.Equal(t, tc.wantCode, rec.Code)
			if tc.wantCode == http.StatusUnprocessableEntity {
				assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
			}
		})
	}
}

func TestTempPasswordLifecycle_RestrictionsExpiryReissueAndForcedChange(t *testing.T) {
	router, clock, repo, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("temp-%d", time.Now().UnixNano())
	_, adminCookie := seedAndLogin(tag+"-admin@gov.local", "AdminPass123", staff.RoleAdministrator)

	createRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName":       "Temp Admin",
		"email":             tag + "-newadmin@gov.local",
		"roles":             []string{staff.RoleAdministrator},
		"temporaryPassword": "TempPassword1",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var created openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.True(t, created.MustChangePassword)
	require.NotNil(t, created.TempPasswordExpiresAt)
	assert.Equal(t, clock.Now().Add(24*time.Hour), created.TempPasswordExpiresAt.UTC())

	loginRec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":        tag + "-newadmin@gov.local",
		"password":     "TempPassword1",
		"stayLoggedIn": true,
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	var loginUser openapi.StaffMember
	require.NoError(t, json.Unmarshal(loginRec.Body.Bytes(), &loginUser))
	assert.True(t, loginUser.MustChangePassword)
	require.NotNil(t, loginUser.TempPasswordExpiresAt)
	assert.Equal(t, clock.Now().Add(24*time.Hour), loginUser.TempPasswordExpiresAt.UTC())
	tempCookie := loginRec.Result().Cookies()[0]

	stored, err := repo.GetByID(context.Background(), created.Id.String())
	require.NoError(t, err)
	require.NotNil(t, stored.LastLoginAt)
	assert.Equal(t, clock.Now(), stored.LastLoginAt.UTC())

	meRec := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, tempCookie)
	require.Equal(t, http.StatusOK, meRec.Code)
	var meUser openapi.StaffMember
	require.NoError(t, json.Unmarshal(meRec.Body.Bytes(), &meUser))
	assert.True(t, meUser.MustChangePassword)

	blockedRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil, tempCookie)
	require.Equal(t, http.StatusForbidden, blockedRec.Code)
	var problem openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(blockedRec.Body.Bytes(), &problem))
	assert.Equal(t, "https://gov-portal.local/problems/password-change-required", problem.Type)

	reuseRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"newPassword": "TempPassword1",
	}, tempCookie)
	require.Equal(t, http.StatusUnprocessableEntity, reuseRec.Code)

	weakRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"newPassword": "short1A",
	}, tempCookie)
	require.Equal(t, http.StatusUnprocessableEntity, weakRec.Code)

	clock.Advance(24 * time.Hour)

	expiredLogin := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-newadmin@gov.local",
		"password": "TempPassword1",
	})
	require.Equal(t, http.StatusUnauthorized, expiredLogin.Code)
	assert.Contains(t, expiredLogin.Body.String(), "Temporary password has expired")

	expiredMe := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, tempCookie)
	require.Equal(t, http.StatusUnauthorized, expiredMe.Code)
	assert.Contains(t, expiredMe.Body.String(), "Temporary password has expired")

	adminResetCookie := seedFreshSession(t, router, tag+"-admin@gov.local", "AdminPass123")
	reissueRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+created.Id.String()+"/reset-password", map[string]any{
		"temporaryPassword": "TempPassword2",
	}, adminResetCookie)
	require.Equal(t, http.StatusOK, reissueRec.Code)

	login2 := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-newadmin@gov.local",
		"password": "TempPassword2",
	})
	require.Equal(t, http.StatusOK, login2.Code)
	tempCookie2 := login2.Result().Cookies()[0]

	otherTempCookie := seedFreshSession(t, router, tag+"-newadmin@gov.local", "TempPassword2")

	logoutCookie := seedFreshSession(t, router, tag+"-newadmin@gov.local", "TempPassword2")
	logoutRec := doJSON(router, http.MethodPost, "/api/v1/auth/logout", nil, logoutCookie)
	assert.Equal(t, http.StatusNoContent, logoutRec.Code)

	changeRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"newPassword": "PermanentPassword9",
	}, tempCookie2)
	require.Equal(t, http.StatusOK, changeRec.Code)
	require.NotEmpty(t, changeRec.Result().Cookies())
	rotatedCookie := changeRec.Result().Cookies()[0]
	var changedUser openapi.StaffMember
	require.NoError(t, json.Unmarshal(changeRec.Body.Bytes(), &changedUser))
	assert.False(t, changedUser.MustChangePassword)
	assert.Nil(t, changedUser.TempPasswordExpiresAt)

	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, otherTempCookie).Code)
	unlockedRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil, rotatedCookie)
	require.Equal(t, http.StatusOK, unlockedRec.Code)
}

func TestForcedPasswordChange_ResetsSessionExpiryCap(t *testing.T) {
	router, clock, _, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("expiry-reset-%d", time.Now().UnixNano())
	_, adminCookie := seedAndLogin(tag+"-admin@gov.local", "AdminPass123", staff.RoleAdministrator)

	createRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName":       "Expiring Temp User",
		"email":             tag + "-user@gov.local",
		"roles":             []string{staff.RoleOperator},
		"temporaryPassword": "TempPassword1",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)

	// Log in 10 minutes before the temporary password expires so login caps SessionExpiresAtKey to TempPasswordExpiresAt.
	clock.Advance(23*time.Hour + 50*time.Minute)
	tempCookie := seedFreshSession(t, router, tag+"-user@gov.local", "TempPassword1")

	changeRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"newPassword": "PermanentPassword9",
	}, tempCookie)
	require.Equal(t, http.StatusOK, changeRec.Code)
	require.NotEmpty(t, changeRec.Result().Cookies())
	rotatedCookie := changeRec.Result().Cookies()[0]

	clock.Advance(2 * time.Hour)
	meRec := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, rotatedCookie)
	assert.Equal(t, http.StatusOK, meRec.Code)
}

func TestPasswordEndpoints_RejectCrossSiteCSRF(t *testing.T) {
	router, _, _, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("csrf-%d", time.Now().UnixNano())
	_, adminCookie := seedAndLogin(tag+"-admin@gov.local", "AdminPass123", staff.RoleAdministrator)
	target, targetCookie := seedAndLogin(tag+"-target@gov.local", "TargetPass1", staff.RoleEditor)

	changeReq := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/auth/change-password", bytes.NewReader([]byte(`{"currentPassword":"TargetPass1","newPassword":"NewPassword2"}`)))
	changeReq.Header.Set("Content-Type", "application/json")
	changeReq.Header.Set("Sec-Fetch-Site", "cross-site")
	changeReq.AddCookie(targetCookie)
	changeRec := httptest.NewRecorder()
	router.ServeHTTP(changeRec, changeReq)
	assert.Equal(t, http.StatusForbidden, changeRec.Code)

	resetReq := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/staff-members/"+target.ID+"/reset-password", bytes.NewReader([]byte(`{"temporaryPassword":"TempResetPass1"}`)))
	resetReq.Header.Set("Content-Type", "application/json")
	resetReq.Header.Set("Sec-Fetch-Site", "cross-site")
	resetReq.AddCookie(adminCookie)
	resetRec := httptest.NewRecorder()
	router.ServeHTTP(resetRec, resetReq)
	assert.Equal(t, http.StatusForbidden, resetRec.Code)
}

func TestPersonalPasswordChange_MultiDeviceRevocation(t *testing.T) {
	router, _, _, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("personal-%d", time.Now().UnixNano())
	_, deviceA := seedAndLogin(tag+"-user@gov.local", "InitialPass1", staff.RoleOperator)
	deviceB := seedFreshSession(t, router, tag+"-user@gov.local", "InitialPass1")

	missingRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"newPassword": "NewPassword2",
	}, deviceA)
	require.Equal(t, http.StatusUnprocessableEntity, missingRec.Code)

	wrongRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"currentPassword": "WrongPassword1",
		"newPassword":     "NewPassword2",
	}, deviceA)
	require.Equal(t, http.StatusUnprocessableEntity, wrongRec.Code)

	reuseRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"currentPassword": "InitialPass1",
		"newPassword":     "InitialPass1",
	}, deviceA)
	require.Equal(t, http.StatusUnprocessableEntity, reuseRec.Code)

	okRec := doJSON(router, http.MethodPost, "/api/v1/auth/change-password", map[string]any{
		"currentPassword": "InitialPass1",
		"newPassword":     "NewPassword2",
	}, deviceA)
	require.Equal(t, http.StatusOK, okRec.Code)
	require.NotEmpty(t, okRec.Result().Cookies())
	rotatedDeviceA := okRec.Result().Cookies()[0]
	assert.NotEqual(t, deviceA.Value, rotatedDeviceA.Value)

	assert.Equal(t, http.StatusOK, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, rotatedDeviceA).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceA).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceB).Code)

	oldLogin := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-user@gov.local",
		"password": "InitialPass1",
	})
	assert.Equal(t, http.StatusUnauthorized, oldLogin.Code)

	newLogin := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-user@gov.local",
		"password": "NewPassword2",
	})
	assert.Equal(t, http.StatusOK, newLogin.Code)
}

func TestAdminPasswordReset_SelfResetAndRevokesAllSessionsAcrossReactivation(t *testing.T) {
	router, _, _, seedAndLogin := setupPasswordSecurityServer(t)
	tag := fmt.Sprintf("reset-%d", time.Now().UnixNano())
	admin, adminCookie := seedAndLogin(tag+"-admin@gov.local", "AdminPass123", staff.RoleAdministrator)
	target, deviceA := seedAndLogin(tag+"-target@gov.local", "TargetPass1", staff.RoleEditor)
	deviceB := seedFreshSession(t, router, tag+"-target@gov.local", "TargetPass1")

	selfReset := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+admin.ID+"/reset-password", map[string]any{
		"temporaryPassword": "NewAdminPass1",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, selfReset.Code)

	resetRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/reset-password", map[string]any{
		"temporaryPassword": "TempResetPass1",
	}, adminCookie)
	require.Equal(t, http.StatusOK, resetRec.Code)
	var resetDetail openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(resetRec.Body.Bytes(), &resetDetail))
	assert.True(t, resetDetail.MustChangePassword)
	assert.True(t, resetDetail.IsActive)

	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceA).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceB).Code)

	require.Equal(t, http.StatusOK, doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/disable", nil, adminCookie).Code)
	require.Equal(t, http.StatusOK, doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/enable", nil, adminCookie).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceA).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, deviceB).Code)
}

func seedFreshSession(t *testing.T, router http.Handler, email, password string) *http.Cookie {
	t.Helper()
	rec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    email,
		"password": password,
	})
	require.Equal(t, http.StatusOK, rec.Code)
	require.NotEmpty(t, rec.Result().Cookies())
	return rec.Result().Cookies()[0]
}
