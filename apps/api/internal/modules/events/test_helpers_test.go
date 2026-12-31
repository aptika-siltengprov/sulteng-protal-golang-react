package events_test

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
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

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

type eventsStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a eventsStaffAuthAdapter) GetByID(ctx context.Context, id string) (events.StaffIdentity, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return events.StaffIdentity{}, events.ErrNotFound
		}
		return events.StaffIdentity{}, err
	}
	return events.StaffIdentity{
		ID:                    m.ID,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

type eventsTaxonomyAdapter struct {
	repo *taxonomy.Repository
}

func (a eventsTaxonomyAdapter) GetCategoryByID(ctx context.Context, id string) (events.CategoryInfo, error) {
	cat, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return events.CategoryInfo{}, events.ErrNotFound
		}
		return events.CategoryInfo{}, err
	}
	return events.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) GetEventCategoryBySlug(ctx context.Context, slug string) (events.CategoryInfo, error) {
	cat, err := a.repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeEvent, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return events.CategoryInfo{}, events.ErrNotFound
		}
		return events.CategoryInfo{}, err
	}
	return events.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) ListCategoriesByIDs(ctx context.Context, ids []string) ([]events.TaxonomyRef, error) {
	cats, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.TaxonomyRef, 0, len(cats))
	for _, c := range cats {
		out = append(out, events.TaxonomyRef{
			ID:         c.ID,
			Name:       c.Name,
			Slug:       c.Slug,
			ArchivedAt: c.ArchivedAt,
		})
	}
	return out, nil
}

func (a eventsTaxonomyAdapter) GetTagBySlug(ctx context.Context, slug string) (events.TaxonomyRef, error) {
	tag, err := a.repo.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrTagNotFound) {
			return events.TaxonomyRef{}, events.ErrNotFound
		}
		return events.TaxonomyRef{}, err
	}
	return events.TaxonomyRef{
		ID:         tag.ID,
		Name:       tag.Name,
		Slug:       tag.Slug,
		ArchivedAt: tag.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]events.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, events.TaxonomyRef{
			ID:         t.ID,
			Name:       t.Name,
			Slug:       t.Slug,
			ArchivedAt: t.ArchivedAt,
		})
	}
	return out, nil
}

type healthHandler struct{}

func (healthHandler) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

type settingsStubHandler struct{}

func (settingsStubHandler) GetSiteSettings(context.Context, openapi.GetSiteSettingsRequestObject) (openapi.GetSiteSettingsResponseObject, error) {
	return openapi.GetSiteSettings200JSONResponse{}, nil
}

func (settingsStubHandler) UpdateSiteSettings(context.Context, openapi.UpdateSiteSettingsRequestObject) (openapi.UpdateSiteSettingsResponseObject, error) {
	return openapi.UpdateSiteSettings200JSONResponse{}, nil
}

type navigationStubHandler struct{}

func (navigationStubHandler) GetPublicNavigation(context.Context, openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error) {
	return openapi.GetPublicNavigation200JSONResponse{}, nil
}

func (navigationStubHandler) GetAdminNavigation(context.Context, openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error) {
	return openapi.GetAdminNavigation200JSONResponse{}, nil
}

func (navigationStubHandler) UpdateAdminNavigation(context.Context, openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error) {
	return openapi.UpdateAdminNavigation200JSONResponse{}, nil
}

func (navigationStubHandler) PostUpload(context.Context, openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	return openapi.PostUpload201JSONResponse{}, nil
}

type articlesStubHandler struct{}

func (articlesStubHandler) ListArticles(context.Context, openapi.ListArticlesRequestObject) (openapi.ListArticlesResponseObject, error) {
	return openapi.ListArticles200JSONResponse{}, nil
}
func (articlesStubHandler) CreateArticle(context.Context, openapi.CreateArticleRequestObject) (openapi.CreateArticleResponseObject, error) {
	return openapi.CreateArticle201JSONResponse{}, nil
}
func (articlesStubHandler) GetArticle(context.Context, openapi.GetArticleRequestObject) (openapi.GetArticleResponseObject, error) {
	return openapi.GetArticle200JSONResponse{}, nil
}
func (articlesStubHandler) UpdateArticle(context.Context, openapi.UpdateArticleRequestObject) (openapi.UpdateArticleResponseObject, error) {
	return openapi.UpdateArticle200JSONResponse{}, nil
}
func (articlesStubHandler) ArchiveArticle(context.Context, openapi.ArchiveArticleRequestObject) (openapi.ArchiveArticleResponseObject, error) {
	return openapi.ArchiveArticle200JSONResponse{}, nil
}
func (articlesStubHandler) RestoreArticle(context.Context, openapi.RestoreArticleRequestObject) (openapi.RestoreArticleResponseObject, error) {
	return openapi.RestoreArticle200JSONResponse{}, nil
}
func (articlesStubHandler) ListPublicArticles(context.Context, openapi.ListPublicArticlesRequestObject) (openapi.ListPublicArticlesResponseObject, error) {
	return openapi.ListPublicArticles200JSONResponse{}, nil
}
func (articlesStubHandler) GetPublicArticleBySlug(context.Context, openapi.GetPublicArticleBySlugRequestObject) (openapi.GetPublicArticleBySlugResponseObject, error) {
	return openapi.GetPublicArticleBySlug200JSONResponse{}, nil
}

type authHandler struct{ *auth.Handler }
type staffHandler struct{ *staff.Handler }
type taxonomyHandler struct{ *taxonomy.Handler }
type eventsHandler struct{ *events.Handler }

type eventsArticleAdapter struct {
	repo *articles.Repository
}

func (a eventsArticleAdapter) GetByID(ctx context.Context, id string) (events.ArticleInfo, error) {
	art, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, articles.ErrNotFound) {
			return events.ArticleInfo{}, events.ErrNotFound
		}
		return events.ArticleInfo{}, err
	}
	return events.ArticleInfo{
		ID:         art.ID,
		Slug:       art.Slug,
		Title:      art.Title,
		Status:     art.Status,
		ArchivedAt: art.ArchivedAt,
	}, nil
}

func (a eventsArticleAdapter) ListByIDs(ctx context.Context, ids []string) ([]events.ArticleInfo, error) {
	arts, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.ArticleInfo, 0, len(arts))
	for _, art := range arts {
		out = append(out, events.ArticleInfo{
			ID:         art.ID,
			Slug:       art.Slug,
			Title:      art.Title,
			Status:     art.Status,
			ArchivedAt: art.ArchivedAt,
		})
	}
	return out, nil
}

type testEnv struct {
	router       http.Handler
	eventsRepo   *events.Repository
	articlesRepo *articles.Repository
	loginAsRole  func(email, role string) (*http.Cookie, string)
}

func setupEventsTestServer(t *testing.T) testEnv {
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

	authSvc := auth.NewService(authStaffAdapter{repo: staffRepo}, hasher)
	taxonomyRepo := taxonomy.NewRepository(tx)
	eventsRepo := events.NewRepository(tx)
	articlesRepo := articles.NewRepository(tx)
	eventsSvc := events.NewService(
		eventsRepo,
		eventsStaffAuthAdapter{repo: staffRepo},
		eventsTaxonomyAdapter{repo: taxonomyRepo},
		eventsArticleAdapter{repo: articlesRepo},
	)
	taxonomySvc := taxonomy.NewService(taxonomyRepo, taxonomyStaffAuthAdapter{repo: staffRepo}, eventsRepo)

	srv := struct {
		healthHandler
		authHandler
		staffHandler
		taxonomyHandler
		eventsHandler
		articlesStubHandler
		settingsStubHandler
		navigationStubHandler
	}{
		authHandler:     authHandler{Handler: auth.NewHandler(authSvc, sm)},
		staffHandler:    staffHandler{Handler: staff.NewHandler(staffSvc, sm)},
		taxonomyHandler: taxonomyHandler{Handler: taxonomy.NewHandler(taxonomySvc, sm)},
		eventsHandler:   eventsHandler{Handler: events.NewHandler(eventsSvc, sm)},
	}

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager:  sm,
		OpenAPISpecPath: "../../../../../api/openapi.yaml",
		StrictServer:    &srv,
	})

	loginAsRole := func(email, role string) (*http.Cookie, string) {
		t.Helper()
		const password = "StrongPassword!123"
		hash, hashErr := hasher.Hash(password)
		require.NoError(t, hashErr)
		member, createErr := staffRepo.UpsertWithRole(ctx, staff.UpsertInput{
			Email:        email,
			DisplayName:  "Test " + role,
			PasswordHash: &hash,
			IsActive:     true,
			RoleName:     role,
		})
		require.NoError(t, createErr)

		rec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
			"email":    email,
			"password": password,
		}, nil)
		require.Equal(t, http.StatusOK, rec.Code)
		cookies := rec.Result().Cookies()
		require.NotEmpty(t, cookies)
		return cookies[0], member.ID
	}

	return testEnv{
		router:       router,
		eventsRepo:   eventsRepo,
		articlesRepo: articlesRepo,
		loginAsRole:  loginAsRole,
	}
}

func doJSON(router http.Handler, method, path string, body any, cookie *http.Cookie) *httptest.ResponseRecorder {
	var buf bytes.Buffer
	if body != nil {
		_ = json.NewEncoder(&buf).Encode(body)
	}
	req := httptest.NewRequest(method, path, &buf)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if cookie != nil {
		req.AddCookie(cookie)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}
