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

type taxonomyStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a taxonomyStaffAuthAdapter) GetByID(ctx context.Context, id string) (taxonomy.StaffIdentity, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return taxonomy.StaffIdentity{}, taxonomy.ErrNotFound
		}
		return taxonomy.StaffIdentity{}, err
	}
	return taxonomy.StaffIdentity{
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
	authHandler := auth.NewHandler(authSvc, sm)
	staffHandler := staff.NewHandler(staffSvc, sm)

	usage := newStubUsageChecker()
	taxRepo := taxonomy.NewRepository(tx)
	taxSvc := taxonomy.NewService(taxRepo, taxonomyStaffAuthAdapter{repo: staffRepo}, usage)
	taxHandler := taxonomy.NewHandler(taxSvc, sm)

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

func TestTaxonomyAPI_CreateGetSlugNormalizationAndUniqueness(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-create@gov.local", staff.RoleOperator)

	unauthRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "News",
	})
	assert.Equal(t, http.StatusUnauthorized, unauthRec.Code)
	assert.Contains(t, unauthRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	badSlugRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Symbols",
		"slug":        "  !!! / ???  ",
	}, operatorCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badSlugRec.Code)
	assert.Contains(t, badSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	createRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public  Announcements!",
		"description": "Official agency announcements",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var created openapi.Category
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.Equal(t, openapi.ContentTypeArticle, created.ContentType)
	assert.Equal(t, "Public  Announcements!", created.Name)
	assert.Equal(t, "public-announcements", created.Slug)
	assert.Equal(t, openapi.CategoryStatusActive, created.Status)
	assert.Equal(t, int64(0), created.UsageCount)
	assert.Nil(t, created.ArchivedAt)
	require.NotNil(t, created.Description)
	assert.Equal(t, "Official agency announcements", *created.Description)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Duplicate",
		"slug":        "  Public_Announcements  ",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
	assert.Contains(t, dupRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	eventSameSlugRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Public Announcements",
		"slug":        "public-announcements",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, eventSameSlugRec.Code)

	usage.SetCount(created.Id.String(), 4)
	getRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+created.Id.String(), nil, operatorCookie)
	require.Equal(t, http.StatusOK, getRec.Code)
	var fetched openapi.Category
	require.NoError(t, json.Unmarshal(getRec.Body.Bytes(), &fetched))
	assert.Equal(t, created.Id, fetched.Id)
	assert.Equal(t, int64(4), fetched.UsageCount)
}

func TestTaxonomyAPI_UpdateSlugStabilityImmutableContentTypeAndDeleteProtection(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tax-admin-update@gov.local", staff.RoleAdministrator)

	createRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Agency News",
		"description": "Original description",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var first openapi.Category
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &first))

	otherRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Press Releases",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, otherRec.Code)
	var second openapi.Category
	require.NoError(t, json.Unmarshal(otherRec.Body.Bytes(), &second))

	renameRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": "Official Agency News",
	}, adminCookie)
	require.Equal(t, http.StatusOK, renameRec.Code)
	var renamed openapi.Category
	require.NoError(t, json.Unmarshal(renameRec.Body.Bytes(), &renamed))
	assert.Equal(t, "Official Agency News", renamed.Name)
	assert.Equal(t, "agency-news", renamed.Slug)
	require.NotNil(t, renamed.Description)
	assert.Equal(t, "Original description", *renamed.Description)

	immutableTypeRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"contentType": "event",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, immutableTypeRec.Code)

	dupSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug": "press-releases",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupSlugRec.Code)

	changeSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug":        "  Agency_Updates!! ",
		"description": "",
	}, adminCookie)
	require.Equal(t, http.StatusOK, changeSlugRec.Code)
	var updated openapi.Category
	require.NoError(t, json.Unmarshal(changeSlugRec.Body.Bytes(), &updated))
	assert.Equal(t, "agency-updates", updated.Slug)
	assert.Nil(t, updated.Description)

	setDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"description": "Restored description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, setDescRec.Code)
	var withDesc openapi.Category
	require.NoError(t, json.Unmarshal(setDescRec.Body.Bytes(), &withDesc))
	require.NotNil(t, withDesc.Description)
	assert.Equal(t, "Restored description", *withDesc.Description)

	omitDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": "Renamed With Description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, omitDescRec.Code)
	var omitted openapi.Category
	require.NoError(t, json.Unmarshal(omitDescRec.Body.Bytes(), &omitted))
	require.NotNil(t, omitted.Description)
	assert.Equal(t, "Restored description", *omitted.Description)

	nullNameRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullNameRec.Code)
	assert.Contains(t, nullNameRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullSlugRec.Code)
	assert.Contains(t, nullSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"description": nil,
	}, adminCookie)
	require.Equal(t, http.StatusOK, nullDescRec.Code)
	var cleared openapi.Category
	require.NoError(t, json.Unmarshal(nullDescRec.Body.Bytes(), &cleared))
	assert.Nil(t, cleared.Description)
	assert.Equal(t, "Renamed With Description", cleared.Name)
	assert.Equal(t, "agency-updates", cleared.Slug)

	usage.SetCount(first.Id.String(), 3)
	inUseDelRec := doJSON(router, http.MethodDelete, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, inUseDelRec.Code)
	assert.Contains(t, inUseDelRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	usage.SetCount(first.Id.String(), 0)
	delRec := doJSON(router, http.MethodDelete, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNoContent, delRec.Code)

	getAfterDelRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNotFound, getAfterDelRec.Code)
}

func TestTaxonomyAPI_ArchiveRestoreFilteringRBACAndPublicEndpoints(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-list@gov.local", staff.RoleOperator)
	editorCookie := seedAndLogin("tax-editor-list@gov.local", staff.RoleEditor)

	activeArticleRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public Notices",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, activeArticleRec.Code)
	var activeArticle openapi.Category
	require.NoError(t, json.Unmarshal(activeArticleRec.Body.Bytes(), &activeArticle))

	archivedArticleRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Legacy Bulletins",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, archivedArticleRec.Code)
	var archivedArticle openapi.Category
	require.NoError(t, json.Unmarshal(archivedArticleRec.Body.Bytes(), &archivedArticle))

	eventRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Community Workshops",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, eventRec.Code)
	var activeEvent openapi.Category
	require.NoError(t, json.Unmarshal(eventRec.Body.Bytes(), &activeEvent))

	usage.SetCount(activeArticle.Id.String(), 2)
	usage.SetCount(archivedArticle.Id.String(), 7)

	archiveRec := doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/archive", nil, operatorCookie)
	require.Equal(t, http.StatusOK, archiveRec.Code)
	var archived openapi.Category
	require.NoError(t, json.Unmarshal(archiveRec.Body.Bytes(), &archived))
	assert.Equal(t, openapi.CategoryStatusArchived, archived.Status)
	assert.NotNil(t, archived.ArchivedAt)
	assert.Equal(t, int64(7), archived.UsageCount)

	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPatch, "/api/v1/categories/"+activeArticle.Id.String(), map[string]any{
		"name": "Blocked",
	}).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodDelete, "/api/v1/categories/"+activeEvent.Id.String(), nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/categories/"+activeArticle.Id.String()+"/archive", nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil).Code)

	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Blocked",
	}, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPatch, "/api/v1/categories/"+activeArticle.Id.String(), map[string]any{
		"name": "Blocked",
	}, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodDelete, "/api/v1/categories/"+activeEvent.Id.String(), nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories/"+activeArticle.Id.String()+"/archive", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories?status=archived", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories?status=all", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories/"+archivedArticle.Id.String(), nil, editorCookie).Code)

	editorGetActiveRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+activeArticle.Id.String(), nil, editorCookie)
	require.Equal(t, http.StatusOK, editorGetActiveRec.Code)
	var editorActive openapi.Category
	require.NoError(t, json.Unmarshal(editorGetActiveRec.Body.Bytes(), &editorActive))
	assert.Equal(t, activeArticle.Id, editorActive.Id)
	assert.Equal(t, openapi.CategoryStatusActive, editorActive.Status)

	editorListRec := doJSON(router, http.MethodGet, "/api/v1/categories?contentType=article", nil, editorCookie)
	require.Equal(t, http.StatusOK, editorListRec.Code)
	var editorList openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(editorListRec.Body.Bytes(), &editorList))
	require.Len(t, editorList.Items, 1)
	assert.Equal(t, activeArticle.Id, editorList.Items[0].Id)
	assert.Equal(t, int64(2), editorList.Items[0].UsageCount)

	opAllRec := doJSON(router, http.MethodGet, "/api/v1/categories?status=all&contentType=article", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opAllRec.Code)
	var opAll openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(opAllRec.Body.Bytes(), &opAll))
	assert.Len(t, opAll.Items, 2)

	opArchivedSearchRec := doJSON(router, http.MethodGet, "/api/v1/categories?status=archived&search=legacy", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opArchivedSearchRec.Code)
	var opArchivedSearch openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(opArchivedSearchRec.Body.Bytes(), &opArchivedSearch))
	require.Len(t, opArchivedSearch.Items, 1)
	assert.Equal(t, archivedArticle.Id, opArchivedSearch.Items[0].Id)

	pubListRec := doJSON(router, http.MethodGet, "/api/v1/public/categories?contentType=article", nil)
	require.Equal(t, http.StatusOK, pubListRec.Code)
	var pubList openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(pubListRec.Body.Bytes(), &pubList))
	require.Len(t, pubList.Items, 1)
	assert.Equal(t, activeArticle.Id, pubList.Items[0].Id)

	pubArchivedSlugRec := doJSON(router, http.MethodGet, "/api/v1/public/categories/article/legacy-bulletins", nil)
	require.Equal(t, http.StatusOK, pubArchivedSlugRec.Code)
	var pubArchived openapi.Category
	require.NoError(t, json.Unmarshal(pubArchivedSlugRec.Body.Bytes(), &pubArchived))
	assert.Equal(t, archivedArticle.Id, pubArchived.Id)
	assert.Equal(t, openapi.CategoryStatusArchived, pubArchived.Status)

	pubMissingRec := doJSON(router, http.MethodGet, "/api/v1/public/categories/event/legacy-bulletins", nil)
	assert.Equal(t, http.StatusNotFound, pubMissingRec.Code)
	assert.Contains(t, pubMissingRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	restoreRec := doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil, operatorCookie)
	require.Equal(t, http.StatusOK, restoreRec.Code)
	var restored openapi.Category
	require.NoError(t, json.Unmarshal(restoreRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.CategoryStatusActive, restored.Status)
	assert.Nil(t, restored.ArchivedAt)

	pubListAfterRestoreRec := doJSON(router, http.MethodGet, "/api/v1/public/categories?contentType=article", nil)
	require.Equal(t, http.StatusOK, pubListAfterRestoreRec.Code)
	var pubAfterRestore openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(pubListAfterRestoreRec.Body.Bytes(), &pubAfterRestore))
	assert.Len(t, pubAfterRestore.Items, 2)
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

func TestTaxonomyAPI_InvalidUUIDReturnsProblemJSON(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tax-admin-uuid@gov.local", staff.RoleAdministrator)

	assertBadRequestProblem(t, doJSON(router, http.MethodGet, "/api/v1/categories/not-a-uuid", nil, adminCookie), "/api/v1/categories/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodPatch, "/api/v1/categories/not-a-uuid", map[string]any{"name": "X"}, adminCookie), "/api/v1/categories/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodDelete, "/api/v1/categories/not-a-uuid", nil, adminCookie), "/api/v1/categories/not-a-uuid")
}

func TestTaxonomyAPI_UnicodeWhitespaceNormalizedInSlug(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-unicode@gov.local", staff.RoleOperator)

	nbspRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public\u00A0Health",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, nbspRec.Code)
	var created openapi.Category
	require.NoError(t, json.Unmarshal(nbspRec.Body.Bytes(), &created))
	assert.Equal(t, "public-health", created.Slug)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public Health",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
}

func TestTaxonomyAPI_ConcurrentPatchPreservesOmittedFields(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	repo := taxonomy.NewRepository(pool)
	svc := taxonomy.NewService(repo, nil, nil)

	created, err := svc.Create(ctx, taxonomy.CreateInput{
		ContentType: taxonomy.ContentTypeArticle,
		Name:        "Initial Category",
		Description: ptr("Initial description"),
	})
	require.NoError(t, err)
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM categories WHERE id = $1", created.ID)
	})

	start := make(chan struct{})
	var wg sync.WaitGroup
	errs := make(chan error, 2)

	wg.Add(2)
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.Update(ctx, taxonomy.UpdateInput{
			ID:   created.ID,
			Slug: ptr("updated-slug-" + created.ID[:8]),
		})
		errs <- updateErr
	}()
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.Update(ctx, taxonomy.UpdateInput{
			ID:   created.ID,
			Name: ptr("Renamed Category"),
		})
		errs <- updateErr
	}()
	close(start)
	wg.Wait()
	close(errs)
	for updateErr := range errs {
		require.NoError(t, updateErr)
	}

	got, err := svc.GetByID(ctx, created.ID)
	require.NoError(t, err)
	assert.Equal(t, "Renamed Category", got.Name)
	assert.Equal(t, "updated-slug-"+created.ID[:8], got.Slug)
	require.NotNil(t, got.Description)
	assert.Equal(t, "Initial description", *got.Description)

	_, err = svc.Update(ctx, taxonomy.UpdateInput{
		ID:          created.ID,
		ContentType: ptr(taxonomy.ContentTypeEvent),
	})
	var valErr taxonomy.ValidationError
	assert.ErrorAs(t, err, &valErr)

	_, err = svc.Update(ctx, taxonomy.UpdateInput{
		ID:          "00000000-0000-0000-0000-000000000000",
		ContentType: ptr(taxonomy.ContentTypeEvent),
	})
	assert.ErrorIs(t, err, taxonomy.ErrNotFound)
}

func ptr(s string) *string {
	return &s
}
