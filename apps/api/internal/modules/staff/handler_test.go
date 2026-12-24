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
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"museum-portal/api/internal/gen/openapi"
	"museum-portal/api/internal/modules/auth"
	"museum-portal/api/internal/modules/staff"
	platformauth "museum-portal/api/internal/platform/auth"
	"museum-portal/api/internal/platform/db/dbtest"
	"museum-portal/api/internal/platform/httpserver"
)

type authRepoAdapter struct {
	repo *staff.Repository
}

func (a authRepoAdapter) GetByEmail(ctx context.Context, email string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByEmail(ctx, email)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return auth.StaffRecord{
		ID:                    m.ID,
		Email:                 m.Email,
		DisplayName:           m.DisplayName,
		PasswordHash:          m.PasswordHash,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

func (a authRepoAdapter) GetByID(ctx context.Context, id string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return auth.StaffRecord{
		ID:                    m.ID,
		Email:                 m.Email,
		DisplayName:           m.DisplayName,
		PasswordHash:          m.PasswordHash,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

func (a authRepoAdapter) ChangePassword(ctx context.Context, id, passwordHash string) (auth.StaffRecord, error) {
	m, err := a.repo.ChangePassword(ctx, id, passwordHash)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return auth.StaffRecord{
		ID:                    m.ID,
		Email:                 m.Email,
		DisplayName:           m.DisplayName,
		PasswordHash:          m.PasswordHash,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

func (a authRepoAdapter) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	return a.repo.UpdateLastLogin(ctx, id, at)
}

func setupStaffTestServer(t *testing.T) (http.Handler, pgx.Tx, func(email, role string) (staff.StaffMember, *http.Cookie)) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	repo := staff.NewRepository(tx)
	svc := staff.NewService(repo)
	adapter := authRepoAdapter{repo: repo}
	hasher := platformauth.NewArgon2idHasher()

	sm := scs.New()
	sm.Lifetime = 24 * time.Hour
	sm.Cookie.Name = "museum_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	authSvc := auth.NewService(adapter, hasher, auth.WithPasswordHasher(hasher), auth.WithPasswordChanger(adapter))
	authHandler := auth.NewHandler(authSvc, sm, auth.WithLoginRecorder(adapter))
	staffHandler := staff.NewHandler(svc, sm)

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer: &composedServer{
			authHandler:  authHandler,
			staffHandler: staffHandler,
		},
	})

	seedAndLogin := func(email, role string) (staff.StaffMember, *http.Cookie) {
		hash, err := hasher.Hash("StrongPass123!")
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
			"password": "StrongPass123!",
		})
		require.Equal(t, http.StatusOK, rec.Code)
		require.NotEmpty(t, rec.Result().Cookies())
		return member, rec.Result().Cookies()[0]
	}

	return router, tx, seedAndLogin
}

type composedServer struct {
	authHandler  *auth.Handler
	staffHandler *staff.Handler
}

func (c *composedServer) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

func (c *composedServer) PostAuthLogin(ctx context.Context, r openapi.PostAuthLoginRequestObject) (openapi.PostAuthLoginResponseObject, error) {
	return c.authHandler.PostAuthLogin(ctx, r)
}
func (c *composedServer) GetAuthMe(ctx context.Context, r openapi.GetAuthMeRequestObject) (openapi.GetAuthMeResponseObject, error) {
	return c.authHandler.GetAuthMe(ctx, r)
}
func (c *composedServer) PostAuthLogout(ctx context.Context, r openapi.PostAuthLogoutRequestObject) (openapi.PostAuthLogoutResponseObject, error) {
	return c.authHandler.PostAuthLogout(ctx, r)
}
func (c *composedServer) PostAuthChangePassword(ctx context.Context, r openapi.PostAuthChangePasswordRequestObject) (openapi.PostAuthChangePasswordResponseObject, error) {
	return c.authHandler.PostAuthChangePassword(ctx, r)
}
func (c *composedServer) ListStaffMembers(ctx context.Context, r openapi.ListStaffMembersRequestObject) (openapi.ListStaffMembersResponseObject, error) {
	return c.staffHandler.ListStaffMembers(ctx, r)
}
func (c *composedServer) CreateStaffMember(ctx context.Context, r openapi.CreateStaffMemberRequestObject) (openapi.CreateStaffMemberResponseObject, error) {
	return c.staffHandler.CreateStaffMember(ctx, r)
}
func (c *composedServer) GetStaffMember(ctx context.Context, r openapi.GetStaffMemberRequestObject) (openapi.GetStaffMemberResponseObject, error) {
	return c.staffHandler.GetStaffMember(ctx, r)
}
func (c *composedServer) UpdateStaffMember(ctx context.Context, r openapi.UpdateStaffMemberRequestObject) (openapi.UpdateStaffMemberResponseObject, error) {
	return c.staffHandler.UpdateStaffMember(ctx, r)
}
func (c *composedServer) DeleteStaffMember(ctx context.Context, r openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	return c.staffHandler.DeleteStaffMember(ctx, r)
}
func (c *composedServer) DisableStaffMember(ctx context.Context, r openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	return c.staffHandler.DisableStaffMember(ctx, r)
}
func (c *composedServer) EnableStaffMember(ctx context.Context, r openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	return c.staffHandler.EnableStaffMember(ctx, r)
}
func (c *composedServer) RestoreStaffMember(ctx context.Context, r openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	return c.staffHandler.RestoreStaffMember(ctx, r)
}
func (c *composedServer) ResetStaffMemberPassword(ctx context.Context, r openapi.ResetStaffMemberPasswordRequestObject) (openapi.ResetStaffMemberPasswordResponseObject, error) {
	return c.staffHandler.ResetStaffMemberPassword(ctx, r)
}

func doJSON(router http.Handler, method, path string, body any, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	var reader *bytes.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		reader = bytes.NewReader(b)
	} else {
		reader = bytes.NewReader(nil)
	}
	req := httptest.NewRequest(method, path, reader)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func TestStaffAPI_AuthRBACAndCSRF(t *testing.T) {
	router, _, seedAndLogin := setupStaffTestServer(t)
	_, curatorCookie := seedAndLogin("http-curator-rbac@museum.org", staff.RoleCurator)
	_, adminCookie := seedAndLogin("http-admin-rbac@museum.org", staff.RoleAdministrator)

	// Unauthenticated -> 401
	unauthRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil)
	assert.Equal(t, http.StatusUnauthorized, unauthRec.Code)
	assert.Contains(t, unauthRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	// Non-admin -> 403
	forbRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil, curatorCookie)
	assert.Equal(t, http.StatusForbidden, forbRec.Code)
	assert.Contains(t, forbRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	// Cross-origin mutation blocked by CSRF middleware -> 403
	req := httptest.NewRequest(http.MethodPost, "http://museum.local/api/v1/staff-members", bytes.NewReader([]byte(`{"displayName":"X","email":"x@museum.org","roles":["editor"]}`)))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Sec-Fetch-Site", "cross-site")
	req.AddCookie(adminCookie)
	csrfRec := httptest.NewRecorder()
	router.ServeHTTP(csrfRec, req)
	assert.Equal(t, http.StatusForbidden, csrfRec.Code)
}

func TestStaffAPI_CreateListDetailPaginationAndValidation(t *testing.T) {
	router, tx, seedAndLogin := setupStaffTestServer(t)
	tag := fmt.Sprintf("api-%d", time.Now().UnixNano())
	admin, adminCookie := seedAndLogin(tag+"-admin@museum.org", staff.RoleAdministrator)

	// Validation error on empty roles.
	badRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName": "No Roles",
		"email":       tag + "-bad@museum.org",
		"roles":       []string{},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badRec.Code)

	// Create 11 staff members with distinct created_at timestamps to verify default page size 10 and newest-first ordering.
	baseTime := time.Now().UTC().Add(-20 * time.Minute)
	_, err := tx.Exec(context.Background(), "UPDATE staff_members SET created_at = $1 WHERE id = $2", baseTime, admin.ID)
	require.NoError(t, err)
	var lastCreated openapi.StaffMemberDetail
	for i := 1; i <= 11; i++ {
		rec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
			"displayName":       fmt.Sprintf("%s User %02d", tag, i),
			"email":             fmt.Sprintf("%s-u%02d@museum.org", tag, i),
			"roles":             []string{staff.RoleEditor},
			"temporaryPassword": "TempPass123",
		}, adminCookie)
		require.Equal(t, http.StatusCreated, rec.Code)
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &lastCreated))
		assert.Equal(t, openapi.Active, lastCreated.Status)
		assert.True(t, lastCreated.IsActive)
		assert.True(t, lastCreated.MustChangePassword)
		assert.Nil(t, lastCreated.LastLoginAt)
		_, err := tx.Exec(context.Background(), "UPDATE staff_members SET created_at = $1 WHERE id = $2", baseTime.Add(time.Duration(i)*time.Minute), lastCreated.Id.String())
		require.NoError(t, err)
	}

	// Default list returns 10 items, newest first.
	listRec := doJSON(router, http.MethodGet, "/api/v1/staff-members?search="+tag, nil, adminCookie)
	require.Equal(t, http.StatusOK, listRec.Code)
	var listResp openapi.StaffMemberListResponse
	require.NoError(t, json.Unmarshal(listRec.Body.Bytes(), &listResp))
	assert.Equal(t, int32(1), listResp.Page)
	assert.Equal(t, int32(10), listResp.PageSize)
	assert.Equal(t, int64(12), listResp.TotalItems)
	assert.Equal(t, int32(2), listResp.TotalPages)
	assert.Len(t, listResp.Items, 10)
	assert.Equal(t, lastCreated.Id, listResp.Items[0].Id)

	// Detail endpoint returns lastLoginAt for admin who logged in.
	detailRec := doJSON(router, http.MethodGet, "/api/v1/staff-members/"+admin.ID, nil, adminCookie)
	require.Equal(t, http.StatusOK, detailRec.Code)
	var adminDetail openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(detailRec.Body.Bytes(), &adminDetail))
	assert.NotNil(t, adminDetail.LastLoginAt)

	// Duplicate email returns 409.
	dupRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName":       "Dup User",
		"email":             string(lastCreated.Email),
		"roles":             []string{staff.RoleCurator},
		"temporaryPassword": "TempPass123",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
}

func TestStaffAPI_SelfActionGuardsAndSessionInvalidation(t *testing.T) {
	router, _, seedAndLogin := setupStaffTestServer(t)
	tag := fmt.Sprintf("sess-%d", time.Now().UnixNano())
	admin, adminCookie := seedAndLogin(tag+"-admin@museum.org", staff.RoleAdministrator)
	target, targetCookie := seedAndLogin(tag+"-target@museum.org", staff.RoleEditor)

	// Self-disable rejected.
	selfDisable := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+admin.ID+"/disable", nil, adminCookie)
	assert.Equal(t, http.StatusConflict, selfDisable.Code)

	// Self-delete rejected.
	selfDelete := doJSON(router, http.MethodDelete, "/api/v1/staff-members/"+admin.ID, nil, adminCookie)
	assert.Equal(t, http.StatusConflict, selfDelete.Code)

	// Self Role change rejected.
	selfRole := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+admin.ID, map[string]any{
		"roles": []string{staff.RoleCurator},
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, selfRole.Code)

	// Name-only change preserves target's session.
	nameEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"displayName": "Renamed Editor",
	}, adminCookie)
	require.Equal(t, http.StatusOK, nameEdit.Code)
	meAfterName := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusOK, meAfterName.Code)

	// Email change invalidates target's session.
	emailEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"email": tag + "-changed@museum.org",
	}, adminCookie)
	require.Equal(t, http.StatusOK, emailEdit.Code)
	meAfterEmail := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterEmail.Code)

	// Re-login with new email, then verify Role change invalidates session.
	loginRec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-changed@museum.org",
		"password": "StrongPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	targetCookie = loginRec.Result().Cookies()[0]

	roleEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"roles": []string{staff.RoleCurator},
	}, adminCookie)
	require.Equal(t, http.StatusOK, roleEdit.Code)
	meAfterRole := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterRole.Code)

	// Re-login, then disable invalidates session.
	loginRec = doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-changed@museum.org",
		"password": "StrongPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	targetCookie = loginRec.Result().Cookies()[0]

	disableRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/disable", nil, adminCookie)
	require.Equal(t, http.StatusOK, disableRec.Code)
	meAfterDisable := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterDisable.Code)

	// Soft-delete -> status=deleted tab -> restore -> disabled with resetRequiredBeforeEnable -> enable rejected.
	delRec := doJSON(router, http.MethodDelete, "/api/v1/staff-members/"+target.ID, nil, adminCookie)
	require.Equal(t, http.StatusOK, delRec.Code)

	deletedList := doJSON(router, http.MethodGet, "/api/v1/staff-members?search="+tag+"&status=deleted", nil, adminCookie)
	require.Equal(t, http.StatusOK, deletedList.Code)
	var delResp openapi.StaffMemberListResponse
	require.NoError(t, json.Unmarshal(deletedList.Body.Bytes(), &delResp))
	require.Equal(t, int64(1), delResp.TotalItems)
	assert.Equal(t, target.ID, delResp.Items[0].Id.String())

	restoreRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/restore", nil, adminCookie)
	require.Equal(t, http.StatusOK, restoreRec.Code)
	var restored openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(restoreRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.Disabled, restored.Status)
	assert.True(t, restored.ResetRequiredBeforeEnable)
	assert.Equal(t, []openapi.StaffRole{openapi.Curator}, restored.Roles)

	enableRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/enable", nil, adminCookie)
	assert.Equal(t, http.StatusConflict, enableRec.Code)
}
