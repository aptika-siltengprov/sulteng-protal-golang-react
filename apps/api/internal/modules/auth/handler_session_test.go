package auth_test

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"

	openapi_types "github.com/oapi-codegen/runtime/types"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
)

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
