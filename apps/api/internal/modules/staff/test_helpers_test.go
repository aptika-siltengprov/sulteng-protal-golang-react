package staff_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/staff"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

type authRepoAdapter struct {
	repo *staff.Repository
}

func toAuthStaffRecord(m staff.StaffMember) auth.StaffRecord {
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
	}
}

func (a authRepoAdapter) GetByEmail(ctx context.Context, email string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByEmail(ctx, email)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return toAuthStaffRecord(m), nil
}

func (a authRepoAdapter) GetByID(ctx context.Context, id string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return toAuthStaffRecord(m), nil
}

func (a authRepoAdapter) ChangePassword(ctx context.Context, id string, expectedSessionVersion int, passwordHash string) (auth.StaffRecord, error) {
	m, err := a.repo.ChangePassword(ctx, id, expectedSessionVersion, passwordHash)
	if err != nil {
		if err == staff.ErrNotFound {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return toAuthStaffRecord(m), nil
}

func (a authRepoAdapter) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	return a.repo.UpdateLastLogin(ctx, id, at)
}

type staffIdentityAdapter struct {
	repo *staff.Repository
}

func (a staffIdentityAdapter) GetByID(ctx context.Context, id string) (platformauth.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return platformauth.StaffIdentity{}, platformauth.ErrNotFound
		}
		return platformauth.StaffIdentity{}, err
	}
	return platformauth.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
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
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	authSvc := auth.NewService(adapter, hasher, auth.WithPasswordHasher(hasher), auth.WithPasswordChanger(adapter))
	authHandler := auth.NewHandler(authSvc, sm, auth.WithLoginRecorder(adapter))
	staffHandler := staff.NewHandler(svc, sm, platformauth.NewSessionAuthenticator(staffIdentityAdapter{repo: repo}))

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
	openapi.StrictServerInterface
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
