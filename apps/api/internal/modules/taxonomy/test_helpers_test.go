package taxonomy_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

type stubUsageChecker struct {
	mu        sync.RWMutex
	counts    map[string]int64
	tagCounts map[string]int64
}

func newStubUsageChecker() *stubUsageChecker {
	return &stubUsageChecker{
		counts:    make(map[string]int64),
		tagCounts: make(map[string]int64),
	}
}

func (u *stubUsageChecker) SetCount(categoryID string, count int64) {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.counts[categoryID] = count
}

func (u *stubUsageChecker) CountByCategoryID(_ context.Context, categoryID string) (int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	return u.counts[categoryID], nil
}

func (u *stubUsageChecker) CountByCategoryIDs(_ context.Context, categoryIDs []string) (map[string]int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	out := make(map[string]int64, len(categoryIDs))
	for _, id := range categoryIDs {
		out[id] = u.counts[id]
	}
	return out, nil
}

func (u *stubUsageChecker) SetTagCount(tagID string, count int64) {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.tagCounts[tagID] = count
}

func (u *stubUsageChecker) CountByTagID(_ context.Context, tagID string) (int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	return u.tagCounts[tagID], nil
}

func (u *stubUsageChecker) CountByTagIDs(_ context.Context, tagIDs []string) (map[string]int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	out := make(map[string]int64, len(tagIDs))
	for _, id := range tagIDs {
		out[id] = u.tagCounts[id]
	}
	return out, nil
}

type authStaffAdapter struct {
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

func (a authStaffAdapter) GetByEmail(ctx context.Context, email string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return toAuthStaffRecord(m), nil
}

func (a authStaffAdapter) GetByID(ctx context.Context, id string) (auth.StaffRecord, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return toAuthStaffRecord(m), nil
}

type staffIdentityAdapter struct {
	repo *staff.Repository
}

func (a staffIdentityAdapter) GetByID(ctx context.Context, id string) (platformauth.StaffIdentity, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return platformauth.StaffIdentity{}, platformauth.ErrNotFound
		}
		return platformauth.StaffIdentity{}, err
	}
	return platformauth.StaffIdentity{
		ID:                    m.ID,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

type composedServer struct {
	authHandler     *auth.Handler
	staffHandler    *staff.Handler
	taxonomyHandler *taxonomy.Handler
}

func (c *composedServer) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}
func (c *composedServer) GetSiteSettings(context.Context, openapi.GetSiteSettingsRequestObject) (openapi.GetSiteSettingsResponseObject, error) {
	return openapi.GetSiteSettings200JSONResponse{}, nil
}
func (c *composedServer) GetPublicNavigation(context.Context, openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error) {
	return openapi.GetPublicNavigation200JSONResponse{}, nil
}
func (c *composedServer) GetAdminNavigation(context.Context, openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error) {
	return openapi.GetAdminNavigation200JSONResponse{}, nil
}
func (c *composedServer) UpdateAdminNavigation(context.Context, openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error) {
	return openapi.UpdateAdminNavigation200JSONResponse{}, nil
}

func (c *composedServer) PostUpload(context.Context, openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	return openapi.PostUpload201JSONResponse{}, nil
}
func (c *composedServer) UpdateSiteSettings(context.Context, openapi.UpdateSiteSettingsRequestObject) (openapi.UpdateSiteSettingsResponseObject, error) {
	return openapi.UpdateSiteSettings200JSONResponse{}, nil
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
func (c *composedServer) ListCategories(ctx context.Context, r openapi.ListCategoriesRequestObject) (openapi.ListCategoriesResponseObject, error) {
	return c.taxonomyHandler.ListCategories(ctx, r)
}
func (c *composedServer) CreateCategory(ctx context.Context, r openapi.CreateCategoryRequestObject) (openapi.CreateCategoryResponseObject, error) {
	return c.taxonomyHandler.CreateCategory(ctx, r)
}
func (c *composedServer) GetCategory(ctx context.Context, r openapi.GetCategoryRequestObject) (openapi.GetCategoryResponseObject, error) {
	return c.taxonomyHandler.GetCategory(ctx, r)
}
func (c *composedServer) UpdateCategory(ctx context.Context, r openapi.UpdateCategoryRequestObject) (openapi.UpdateCategoryResponseObject, error) {
	return c.taxonomyHandler.UpdateCategory(ctx, r)
}
func (c *composedServer) DeleteCategory(ctx context.Context, r openapi.DeleteCategoryRequestObject) (openapi.DeleteCategoryResponseObject, error) {
	return c.taxonomyHandler.DeleteCategory(ctx, r)
}
func (c *composedServer) ArchiveCategory(ctx context.Context, r openapi.ArchiveCategoryRequestObject) (openapi.ArchiveCategoryResponseObject, error) {
	return c.taxonomyHandler.ArchiveCategory(ctx, r)
}
func (c *composedServer) RestoreCategory(ctx context.Context, r openapi.RestoreCategoryRequestObject) (openapi.RestoreCategoryResponseObject, error) {
	return c.taxonomyHandler.RestoreCategory(ctx, r)
}
func (c *composedServer) ListPublicCategories(ctx context.Context, r openapi.ListPublicCategoriesRequestObject) (openapi.ListPublicCategoriesResponseObject, error) {
	return c.taxonomyHandler.ListPublicCategories(ctx, r)
}
func (c *composedServer) GetPublicCategoryBySlug(ctx context.Context, r openapi.GetPublicCategoryBySlugRequestObject) (openapi.GetPublicCategoryBySlugResponseObject, error) {
	return c.taxonomyHandler.GetPublicCategoryBySlug(ctx, r)
}
func (c *composedServer) ListTags(ctx context.Context, r openapi.ListTagsRequestObject) (openapi.ListTagsResponseObject, error) {
	return c.taxonomyHandler.ListTags(ctx, r)
}
func (c *composedServer) CreateTag(ctx context.Context, r openapi.CreateTagRequestObject) (openapi.CreateTagResponseObject, error) {
	return c.taxonomyHandler.CreateTag(ctx, r)
}
func (c *composedServer) GetTag(ctx context.Context, r openapi.GetTagRequestObject) (openapi.GetTagResponseObject, error) {
	return c.taxonomyHandler.GetTag(ctx, r)
}
func (c *composedServer) UpdateTag(ctx context.Context, r openapi.UpdateTagRequestObject) (openapi.UpdateTagResponseObject, error) {
	return c.taxonomyHandler.UpdateTag(ctx, r)
}
func (c *composedServer) DeleteTag(ctx context.Context, r openapi.DeleteTagRequestObject) (openapi.DeleteTagResponseObject, error) {
	return c.taxonomyHandler.DeleteTag(ctx, r)
}
func (c *composedServer) ArchiveTag(ctx context.Context, r openapi.ArchiveTagRequestObject) (openapi.ArchiveTagResponseObject, error) {
	return c.taxonomyHandler.ArchiveTag(ctx, r)
}
func (c *composedServer) RestoreTag(ctx context.Context, r openapi.RestoreTagRequestObject) (openapi.RestoreTagResponseObject, error) {
	return c.taxonomyHandler.RestoreTag(ctx, r)
}
func (c *composedServer) ListPublicTags(ctx context.Context, r openapi.ListPublicTagsRequestObject) (openapi.ListPublicTagsResponseObject, error) {
	return c.taxonomyHandler.ListPublicTags(ctx, r)
}
func (c *composedServer) GetPublicTagBySlug(ctx context.Context, r openapi.GetPublicTagBySlugRequestObject) (openapi.GetPublicTagBySlugResponseObject, error) {
	return c.taxonomyHandler.GetPublicTagBySlug(ctx, r)
}
func (c *composedServer) ListEvents(context.Context, openapi.ListEventsRequestObject) (openapi.ListEventsResponseObject, error) {
	return openapi.ListEvents200JSONResponse{}, nil
}
func (c *composedServer) CreateEvent(context.Context, openapi.CreateEventRequestObject) (openapi.CreateEventResponseObject, error) {
	return openapi.CreateEvent201JSONResponse{}, nil
}
func (c *composedServer) GetEvent(context.Context, openapi.GetEventRequestObject) (openapi.GetEventResponseObject, error) {
	return openapi.GetEvent200JSONResponse{}, nil
}
func (c *composedServer) UpdateEvent(context.Context, openapi.UpdateEventRequestObject) (openapi.UpdateEventResponseObject, error) {
	return openapi.UpdateEvent200JSONResponse{}, nil
}
func (c *composedServer) ArchiveEvent(context.Context, openapi.ArchiveEventRequestObject) (openapi.ArchiveEventResponseObject, error) {
	return openapi.ArchiveEvent200JSONResponse{}, nil
}
func (c *composedServer) RestoreEvent(context.Context, openapi.RestoreEventRequestObject) (openapi.RestoreEventResponseObject, error) {
	return openapi.RestoreEvent200JSONResponse{}, nil
}
func (c *composedServer) AdjustEventRegisteredCount(context.Context, openapi.AdjustEventRegisteredCountRequestObject) (openapi.AdjustEventRegisteredCountResponseObject, error) {
	return openapi.AdjustEventRegisteredCount200JSONResponse{}, nil
}
func (c *composedServer) ListPublicEvents(context.Context, openapi.ListPublicEventsRequestObject) (openapi.ListPublicEventsResponseObject, error) {
	return openapi.ListPublicEvents200JSONResponse{}, nil
}
func (c *composedServer) GetPublicEventBySlug(context.Context, openapi.GetPublicEventBySlugRequestObject) (openapi.GetPublicEventBySlugResponseObject, error) {
	return openapi.GetPublicEventBySlug200JSONResponse{}, nil
}
func (c *composedServer) ListArticles(context.Context, openapi.ListArticlesRequestObject) (openapi.ListArticlesResponseObject, error) {
	return openapi.ListArticles200JSONResponse{}, nil
}
func (c *composedServer) CreateArticle(context.Context, openapi.CreateArticleRequestObject) (openapi.CreateArticleResponseObject, error) {
	return openapi.CreateArticle201JSONResponse{}, nil
}
func (c *composedServer) GetArticle(context.Context, openapi.GetArticleRequestObject) (openapi.GetArticleResponseObject, error) {
	return openapi.GetArticle200JSONResponse{}, nil
}
func (c *composedServer) UpdateArticle(context.Context, openapi.UpdateArticleRequestObject) (openapi.UpdateArticleResponseObject, error) {
	return openapi.UpdateArticle200JSONResponse{}, nil
}
func (c *composedServer) ArchiveArticle(context.Context, openapi.ArchiveArticleRequestObject) (openapi.ArchiveArticleResponseObject, error) {
	return openapi.ArchiveArticle200JSONResponse{}, nil
}
func (c *composedServer) RestoreArticle(context.Context, openapi.RestoreArticleRequestObject) (openapi.RestoreArticleResponseObject, error) {
	return openapi.RestoreArticle200JSONResponse{}, nil
}
func (c *composedServer) ListPublicArticles(context.Context, openapi.ListPublicArticlesRequestObject) (openapi.ListPublicArticlesResponseObject, error) {
	return openapi.ListPublicArticles200JSONResponse{}, nil
}
func (c *composedServer) GetPublicArticleBySlug(context.Context, openapi.GetPublicArticleBySlugRequestObject) (openapi.GetPublicArticleBySlugResponseObject, error) {
	return openapi.GetPublicArticleBySlug200JSONResponse{}, nil
}

func setupTaxonomyTestServer(t *testing.T) (http.Handler, *stubUsageChecker, func(email, role string) *http.Cookie) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	staffRepo := staff.NewRepository(tx)
	staffSvc := staff.NewService(staffRepo)
	hasher := platformauth.NewArgon2idHasher()

	sm := scs.New()
	sm.Lifetime = 24 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	authAdapter := authStaffAdapter{repo: staffRepo}
	authSvc := auth.NewService(authAdapter, hasher, auth.WithPasswordHasher(hasher))
	staffAuthenticator := platformauth.NewSessionAuthenticator(staffIdentityAdapter{repo: staffRepo})
	authHandler := auth.NewHandler(authSvc, sm)
	staffHandler := staff.NewHandler(staffSvc, sm, staffAuthenticator)

	usage := newStubUsageChecker()
	taxRepo := taxonomy.NewRepository(tx)
	taxSvc := taxonomy.NewService(taxRepo, usage)
	taxHandler := taxonomy.NewHandler(taxSvc, sm, staffAuthenticator)

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer: &composedServer{
			authHandler:     authHandler,
			staffHandler:    staffHandler,
			taxonomyHandler: taxHandler,
		},
	})

	seedAndLogin := func(email, role string) *http.Cookie {
		hash, err := hasher.Hash("StrongPass123!")
		require.NoError(t, err)
		_, err = staffRepo.UpsertWithRole(ctx, staff.UpsertInput{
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
		return rec.Result().Cookies()[0]
	}

	return router, usage, seedAndLogin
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

func assertBadRequestProblem(t *testing.T, rec *httptest.ResponseRecorder, expectedPath string) {
	t.Helper()
	assert.Equal(t, http.StatusBadRequest, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
	var prob openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &prob))
	assert.Equal(t, int32(http.StatusBadRequest), prob.Status)
	assert.Equal(t, "Bad Request", prob.Title)
	assert.NotEmpty(t, prob.Type)
	require.NotNil(t, prob.Detail)
	assert.NotEmpty(t, *prob.Detail)
	require.NotNil(t, prob.Instance)
	assert.Equal(t, expectedPath, *prob.Instance)
}

func ptr(s string) *string {
	return &s
}
