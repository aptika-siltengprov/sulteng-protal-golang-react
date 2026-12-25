package articles_test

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
	"github.com/stretchr/testify/assert"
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

type authStaffAdapter struct{ repo *staff.Repository }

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

type taxonomyStaffAuthAdapter struct{ repo *staff.Repository }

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

type eventsStaffAuthAdapter struct{ repo *staff.Repository }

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

type eventsTaxonomyAdapter struct{ repo *taxonomy.Repository }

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
		out = append(out, events.TaxonomyRef{ID: c.ID, Name: c.Name, Slug: c.Slug, ArchivedAt: c.ArchivedAt})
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
	return events.TaxonomyRef{ID: tag.ID, Name: tag.Name, Slug: tag.Slug, ArchivedAt: tag.ArchivedAt}, nil
}

func (a eventsTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]events.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, events.TaxonomyRef{ID: t.ID, Name: t.Name, Slug: t.Slug, ArchivedAt: t.ArchivedAt})
	}
	return out, nil
}

type articlesStaffAuthAdapter struct{ repo *staff.Repository }

func (a articlesStaffAuthAdapter) GetByID(ctx context.Context, id string) (articles.StaffIdentity, error) {
	m, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return articles.StaffIdentity{}, articles.ErrNotFound
		}
		return articles.StaffIdentity{}, err
	}
	return articles.StaffIdentity{
		ID:                    m.ID,
		IsActive:              m.IsActive,
		DeletedAt:             m.DeletedAt,
		MustChangePassword:    m.MustChangePassword,
		TempPasswordExpiresAt: m.TempPasswordExpiresAt,
		SessionVersion:        m.SessionVersion,
		Roles:                 m.Roles,
	}, nil
}

type articlesTaxonomyAdapter struct{ repo *taxonomy.Repository }

func (a articlesTaxonomyAdapter) GetCategoryByID(ctx context.Context, id string) (articles.CategoryInfo, error) {
	cat, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return articles.CategoryInfo{}, articles.ErrNotFound
		}
		return articles.CategoryInfo{}, err
	}
	return articles.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) GetArticleCategoryBySlug(ctx context.Context, slug string) (articles.CategoryInfo, error) {
	cat, err := a.repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeArticle, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return articles.CategoryInfo{}, articles.ErrNotFound
		}
		return articles.CategoryInfo{}, err
	}
	return articles.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) ListCategoriesByIDs(ctx context.Context, ids []string) ([]articles.TaxonomyRef, error) {
	cats, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.TaxonomyRef, 0, len(cats))
	for _, c := range cats {
		out = append(out, articles.TaxonomyRef{ID: c.ID, Name: c.Name, Slug: c.Slug, ArchivedAt: c.ArchivedAt})
	}
	return out, nil
}

func (a articlesTaxonomyAdapter) GetTagBySlug(ctx context.Context, slug string) (articles.TaxonomyRef, error) {
	tag, err := a.repo.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrTagNotFound) {
			return articles.TaxonomyRef{}, articles.ErrNotFound
		}
		return articles.TaxonomyRef{}, err
	}
	return articles.TaxonomyRef{ID: tag.ID, Name: tag.Name, Slug: tag.Slug, ArchivedAt: tag.ArchivedAt}, nil
}

func (a articlesTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]articles.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, articles.TaxonomyRef{ID: t.ID, Name: t.Name, Slug: t.Slug, ArchivedAt: t.ArchivedAt})
	}
	return out, nil
}

type compositeUsageChecker struct {
	checkers []taxonomy.UsageChecker
}

func (c compositeUsageChecker) CountByCategoryID(ctx context.Context, categoryID string) (int64, error) {
	var total int64
	for _, ch := range c.checkers {
		n, err := ch.CountByCategoryID(ctx, categoryID)
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func (c compositeUsageChecker) CountByCategoryIDs(ctx context.Context, categoryIDs []string) (map[string]int64, error) {
	total := make(map[string]int64, len(categoryIDs))
	for _, ch := range c.checkers {
		counts, err := ch.CountByCategoryIDs(ctx, categoryIDs)
		if err != nil {
			return nil, err
		}
		for id, n := range counts {
			total[id] += n
		}
	}
	return total, nil
}

func (c compositeUsageChecker) CountByTagID(ctx context.Context, tagID string) (int64, error) {
	var total int64
	for _, ch := range c.checkers {
		n, err := ch.CountByTagID(ctx, tagID)
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func (c compositeUsageChecker) CountByTagIDs(ctx context.Context, tagIDs []string) (map[string]int64, error) {
	total := make(map[string]int64, len(tagIDs))
	for _, ch := range c.checkers {
		counts, err := ch.CountByTagIDs(ctx, tagIDs)
		if err != nil {
			return nil, err
		}
		for id, n := range counts {
			total[id] += n
		}
	}
	return total, nil
}

type healthHandler struct{}

func (healthHandler) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

type authHandler struct{ *auth.Handler }
type staffHandler struct{ *staff.Handler }
type taxonomyHandler struct{ *taxonomy.Handler }
type eventsHandler struct{ *events.Handler }
type articlesHandler struct{ *articles.Handler }

type testEnv struct {
	router        http.Handler
	loginAsRole   func(email, role string) (*http.Cookie, string)
	setTimestamps func(id string, updatedAt time.Time, publishedAt *time.Time)
}

func setupArticlesTestServer(t *testing.T) testEnv {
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

	eventsSvc := events.NewService(eventsRepo, eventsStaffAuthAdapter{repo: staffRepo}, eventsTaxonomyAdapter{repo: taxonomyRepo})
	articlesSvc := articles.NewService(articlesRepo, articlesStaffAuthAdapter{repo: staffRepo}, articlesTaxonomyAdapter{repo: taxonomyRepo})
	taxonomySvc := taxonomy.NewService(
		taxonomyRepo,
		taxonomyStaffAuthAdapter{repo: staffRepo},
		compositeUsageChecker{checkers: []taxonomy.UsageChecker{eventsRepo, articlesRepo}},
	)

	srv := struct {
		healthHandler
		authHandler
		staffHandler
		taxonomyHandler
		eventsHandler
		articlesHandler
	}{
		authHandler:     authHandler{Handler: auth.NewHandler(authSvc, sm)},
		staffHandler:    staffHandler{Handler: staff.NewHandler(staffSvc, sm)},
		taxonomyHandler: taxonomyHandler{Handler: taxonomy.NewHandler(taxonomySvc, sm)},
		eventsHandler:   eventsHandler{Handler: events.NewHandler(eventsSvc, sm)},
		articlesHandler: articlesHandler{Handler: articles.NewHandler(articlesSvc, sm)},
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

	setTimestamps := func(id string, updatedAt time.Time, publishedAt *time.Time) {
		t.Helper()
		var execErr error
		if publishedAt != nil {
			_, execErr = tx.Exec(ctx, "UPDATE articles SET updated_at = $2, published_at = $3 WHERE id = $1", id, updatedAt, *publishedAt)
		} else {
			_, execErr = tx.Exec(ctx, "UPDATE articles SET updated_at = $2 WHERE id = $1", id, updatedAt)
		}
		require.NoError(t, execErr)
	}

	return testEnv{
		router:        router,
		loginAsRole:   loginAsRole,
		setTimestamps: setTimestamps,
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

func TestArticlesRBAC(t *testing.T) {
	env := setupArticlesTestServer(t)

	rec := doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, nil)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)

	opCookie, _ := env.loginAsRole("op-articles@gov.local", "operator")
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, opCookie)
	assert.Equal(t, http.StatusForbidden, rec.Code)

	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Blocked",
	}, opCookie)
	assert.Equal(t, http.StatusForbidden, rec.Code)

	edCookie, _ := env.loginAsRole("ed-articles@gov.local", "editor")
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, edCookie)
	assert.Equal(t, http.StatusOK, rec.Code)
}

func TestArticlesLifecycleAndValidation(t *testing.T) {
	env := setupArticlesTestServer(t)
	edCookie, _ := env.loginAsRole("ed-life@gov.local", "editor")

	// Draft without body succeeds and auto-generates normalized slug.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "  Pengumuman Layanan Publik 2026! ",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)

	var draft openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draft))
	assert.Equal(t, "pengumuman-layanan-publik-2026", draft.Slug)
	assert.Equal(t, openapi.ArticleStatus("draft"), draft.Status)
	assert.Nil(t, draft.PublishedAt)

	// Draft article is hidden from public list and slug lookup.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var publicList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &publicList))
	assert.Empty(t, publicList.Items)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusNotFound, rec.Code)

	// Duplicate slug fails with 409.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Another",
		"slug":  "Pengumuman Layanan Publik 2026",
	}, edCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Publishing without body fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Invalid coverImageUrl scheme fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"coverImageUrl": "javascript:alert(1)",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publish with body sets publishedAt.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"body":          "Isi pengumuman lengkap.",
		"coverImageUrl": "https://example.com/cover.jpg",
		"status":        "published",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var published openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &published))
	require.NotNil(t, published.PublishedAt)
	firstPublishedAt := *published.PublishedAt

	// Unpublish then republish preserves publishedAt.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "draft",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "published",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var republished openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &republished))
	require.NotNil(t, republished.PublishedAt)
	assert.True(t, firstPublishedAt.Equal(*republished.PublishedAt))

	// Archive keeps status and blocks status change while allowing metadata edit.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+draft.Id.String()+"/archive", nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var archived openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &archived))
	assert.NotNil(t, archived.ArchivedAt)
	assert.Equal(t, openapi.ArticleStatus("published"), archived.Status)

	// Archived slug is still reserved.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Reused Slug",
		"slug":  draft.Slug,
	}, edCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Status change blocked while archived.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "draft",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Metadata edit allowed while archived.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"excerpt": "Ringkasan diperbarui",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Public slug returns 404 while archived.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusNotFound, rec.Code)

	// Restore returns preserved published status and makes article public again.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+draft.Id.String()+"/restore", nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var restored openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &restored))
	assert.Nil(t, restored.ArchivedAt)
	assert.Equal(t, openapi.ArticleStatus("published"), restored.Status)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusOK, rec.Code)
}

func TestArticlesTaxonomyAndCombinedUsage(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-art@gov.local", "administrator")

	// Create article category, event category, and shared tag.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Utama",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var articleCat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &articleCat))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Workshop",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var eventCat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &eventCat))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Digitalisasi",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var sharedTag openapi.Tag
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &sharedTag))

	// Reject event-scoped category on article.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "Wrong Cat",
		"categoryId": eventCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Create article with article category + shared tag.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "Artikel Digital",
		"excerpt":    "Ringkasan digital",
		"body":       "Isi artikel digital.",
		"categoryId": articleCat.Id.String(),
		"tagIds":     []string{sharedTag.Id.String()},
		"status":     "published",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var createdArticle openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &createdArticle))

	// Create event with same shared tag to verify combined usage count.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Event Digital",
		"startsAt": "2026-12-30T09:00:00Z",
		"tagIds":   []string{sharedTag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)

	// Shared tag usage count sums events (1) + articles (1) = 2.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/tags", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var tagsResp openapi.TagListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &tagsResp))
	var foundTag *openapi.Tag
	for i := range tagsResp.Items {
		if tagsResp.Items[i].Id == sharedTag.Id {
			foundTag = &tagsResp.Items[i]
		}
	}
	require.NotNil(t, foundTag)
	assert.Equal(t, int64(2), foundTag.UsageCount)

	// Article category and shared tag cannot be deleted while referenced.
	rec = doJSON(env.router, http.MethodDelete, "/api/v1/categories/"+articleCat.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)
	rec = doJSON(env.router, http.MethodDelete, "/api/v1/tags/"+sharedTag.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Archive category & tag, verify existing article can still keep them on edit.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories/"+articleCat.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	rec = doJSON(env.router, http.MethodPost, "/api/v1/tags/"+sharedTag.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// New article cannot use archived category or tag.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "Blocked Cat",
		"categoryId": articleCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Blocked Tag",
		"tagIds": []string{sharedTag.Id.String()},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Existing article keeps archived category and tag when unchanged.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+createdArticle.Id.String(), map[string]any{
		"title":      "Artikel Digital Updated",
		"categoryId": articleCat.Id.String(),
		"tagIds":     []string{sharedTag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Public filter by unknown category/tag returns empty paginated list.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?categorySlug=does-not-exist", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var emptyResp openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &emptyResp))
	assert.Empty(t, emptyResp.Items)
	assert.Equal(t, int64(0), emptyResp.TotalItems)

	// Public filter by existing categorySlug returns the published article.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?categorySlug="+articleCat.Slug+"&tagSlug="+sharedTag.Slug, nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var filtered openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &filtered))
	require.Len(t, filtered.Items, 1)
	assert.Equal(t, createdArticle.Id, filtered.Items[0].Id)

	// Admin list search matches excerpt.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?search=Ringkasan+digital", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminList))
	require.Len(t, adminList.Items, 1)
	assert.Equal(t, createdArticle.Id, adminList.Items[0].Id)
}

func TestArticlesListFilteringOrderingAndPagination(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-list@gov.local", "administrator")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catA openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catA))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Pengumuman",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catB openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catB))

	create := func(payload map[string]any) openapi.Article {
		t.Helper()
		r := doJSON(env.router, http.MethodPost, "/api/v1/articles", payload, adminCookie)
		require.Equal(t, http.StatusCreated, r.Code)
		var art openapi.Article
		require.NoError(t, json.Unmarshal(r.Body.Bytes(), &art))
		return art
	}

	firstPublished := create(map[string]any{
		"title":      "First Published",
		"body":       "Body 1",
		"categoryId": catA.Id.String(),
		"status":     "published",
	})
	draftArt := create(map[string]any{
		"title":      "Draft Only",
		"categoryId": catA.Id.String(),
		"status":     "draft",
	})
	secondPublished := create(map[string]any{
		"title":      "Second Published",
		"body":       "Body 2",
		"categoryId": catB.Id.String(),
		"status":     "published",
	})
	archivedArt := create(map[string]any{
		"title":      "Archived Published",
		"body":       "Body 3",
		"categoryId": catA.Id.String(),
		"status":     "published",
	})
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+archivedArt.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Set deterministic timestamps so ordering is asserted regardless of transaction-scoped NOW().
	baseTime := time.Date(2026, 12, 20, 10, 0, 0, 0, time.UTC)
	firstPubAt := baseTime
	secondPubAt := baseTime.Add(2 * time.Hour)
	env.setTimestamps(draftArt.Id.String(), baseTime.Add(10*time.Minute), nil)
	env.setTimestamps(secondPublished.Id.String(), baseTime.Add(2*time.Hour), &secondPubAt)
	env.setTimestamps(firstPublished.Id.String(), baseTime.Add(3*time.Hour), &firstPubAt)

	// Admin list defaults to active, ordered by updated_at DESC, and supports pagination.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?page=1&pageSize=2", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminPage1 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminPage1))
	assert.Equal(t, int64(3), adminPage1.TotalItems)
	assert.Equal(t, int32(2), adminPage1.TotalPages)
	require.Len(t, adminPage1.Items, 2)
	assert.Equal(t, firstPublished.Id, adminPage1.Items[0].Id)
	assert.Equal(t, secondPublished.Id, adminPage1.Items[1].Id)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?page=2&pageSize=2", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminPage2 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminPage2))
	require.Len(t, adminPage2.Items, 1)
	assert.Equal(t, draftArt.Id, adminPage2.Items[0].Id)

	// Admin status filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?status=draft", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var draftList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draftList))
	require.Len(t, draftList.Items, 1)
	assert.Equal(t, draftArt.Id, draftList.Items[0].Id)

	// Admin categoryId filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?categoryId="+catB.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var catBList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catBList))
	require.Len(t, catBList.Items, 1)
	assert.Equal(t, secondPublished.Id, catBList.Items[0].Id)

	// Admin archived filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?archived=true", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var archivedList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &archivedList))
	require.Len(t, archivedList.Items, 1)
	assert.Equal(t, archivedArt.Id, archivedList.Items[0].Id)

	// Public list excludes draft & archived, orders by published_at DESC, and paginates.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?page=1&pageSize=1", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var pubPage1 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &pubPage1))
	assert.Equal(t, int64(2), pubPage1.TotalItems)
	assert.Equal(t, int32(2), pubPage1.TotalPages)
	require.Len(t, pubPage1.Items, 1)
	assert.Equal(t, secondPublished.Id, pubPage1.Items[0].Id)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?page=2&pageSize=1", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var pubPage2 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &pubPage2))
	require.Len(t, pubPage2.Items, 1)
	assert.Equal(t, firstPublished.Id, pubPage2.Items[0].Id)
}
