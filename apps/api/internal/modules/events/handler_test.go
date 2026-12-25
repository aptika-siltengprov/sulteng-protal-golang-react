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
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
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

type testEnv struct {
	router      http.Handler
	eventsRepo  *events.Repository
	loginAsRole func(email, role string) (*http.Cookie, string)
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
	eventsSvc := events.NewService(eventsRepo, eventsStaffAuthAdapter{repo: staffRepo}, eventsTaxonomyAdapter{repo: taxonomyRepo})
	taxonomySvc := taxonomy.NewService(taxonomyRepo, taxonomyStaffAuthAdapter{repo: staffRepo}, eventsRepo)

	srv := struct {
		healthHandler
		authHandler
		staffHandler
		taxonomyHandler
		eventsHandler
		articlesStubHandler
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
		router:      router,
		eventsRepo:  eventsRepo,
		loginAsRole: loginAsRole,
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

func TestEventsAuthAndRBAC(t *testing.T) {
	env := setupEventsTestServer(t)
	operatorCookie, _ := env.loginAsRole("operator@events.test", "operator")
	editorCookie, editorID := env.loginAsRole("editor@events.test", "editor")
	adminCookie, _ := env.loginAsRole("admin@events.test", "administrator")

	const dummyID = "00000000-0000-0000-0000-000000000001"
	adminEndpoints := []struct {
		method string
		path   string
		body   any
	}{
		{http.MethodGet, "/api/v1/events", nil},
		{http.MethodPost, "/api/v1/events", map[string]any{"title": "Test", "startsAt": "2027-01-10T09:00:00Z"}},
		{http.MethodGet, "/api/v1/events/" + dummyID, nil},
		{http.MethodPatch, "/api/v1/events/" + dummyID, map[string]any{"title": "Updated"}},
		{http.MethodPost, "/api/v1/events/" + dummyID + "/archive", nil},
		{http.MethodPost, "/api/v1/events/" + dummyID + "/restore", nil},
	}

	for _, ep := range adminEndpoints {
		rec := doJSON(env.router, ep.method, ep.path, ep.body, nil)
		assert.Equal(t, http.StatusUnauthorized, rec.Code, "%s %s unauthenticated", ep.method, ep.path)
		assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

		opRec := doJSON(env.router, ep.method, ep.path, ep.body, operatorCookie)
		assert.Equal(t, http.StatusForbidden, opRec.Code, "%s %s operator", ep.method, ep.path)
		assert.Contains(t, opRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
	}

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Agency Townhall 2027",
		"startsAt": "2027-01-15T01:00:00Z",
	}, editorCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)

	var created openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.Equal(t, "Agency Townhall 2027", created.Title)
	assert.Equal(t, "agency-townhall-2027", created.Slug)
	assert.Equal(t, openapi.EventStatusDraft, created.Status)
	assert.Equal(t, openapi.InPerson, created.AttendanceMode)
	assert.Equal(t, "Asia/Makassar", created.Timezone)
	assert.False(t, created.IsAllDay)
	require.NotNil(t, created.CreatedBy)
	assert.Equal(t, editorID, created.CreatedBy.String())
	require.NotNil(t, created.UpdatedBy)
	assert.Equal(t, editorID, created.UpdatedBy.String())
	assert.Nil(t, created.PublishedAt)
	assert.Nil(t, created.CancelledAt)
	assert.Nil(t, created.ArchivedAt)

	getRec := doJSON(env.router, http.MethodGet, "/api/v1/events/"+created.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getRec.Code)

	listRec := doJSON(env.router, http.MethodGet, "/api/v1/events", nil, adminCookie)
	require.Equal(t, http.StatusOK, listRec.Code)
	var listResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(listRec.Body.Bytes(), &listResp))
	assert.Equal(t, int64(1), listResp.TotalItems)
	require.Len(t, listResp.Items, 1)
	assert.Equal(t, created.Id, listResp.Items[0].Id)
}

func TestEventsValidationAndSlugUniqueness(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-val@events.test", "administrator")

	badDatesRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Bad Dates",
		"startsAt": "2027-02-10T10:00:00Z",
		"endsAt":   "2027-02-10T09:00:00Z",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badDatesRec.Code)
	assert.Contains(t, badDatesRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	for _, field := range []string{"onlineUrl", "registrationUrl", "coverImageUrl"} {
		badURLRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
			"title":    "Bad URL " + field,
			"startsAt": "2027-02-10T10:00:00Z",
			field:      "javascript:alert(1)",
		}, adminCookie)
		assert.Equal(t, http.StatusUnprocessableEntity, badURLRec.Code, field)
	}

	pubInPersonRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "In Person No Venue",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "in_person",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubInPersonRec.Code)

	pubOnlineRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Online No URL",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "online",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubOnlineRec.Code)

	pubHybridOnlyVenueRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Hybrid Only Venue",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "hybrid",
		"venueName":      "Main Hall",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubHybridOnlyVenueRec.Code)

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "First Event",
		"slug":     "  Custom_Slug!  ",
		"startsAt": "2027-02-10T10:00:00Z",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var first openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &first))
	assert.Equal(t, "custom-slug", first.Slug)

	archiveRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+first.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, archiveRec.Code)

	dupRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Second Event",
		"slug":     "custom-slug",
		"startsAt": "2027-02-11T10:00:00Z",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)

	activeCreateRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Second Event",
		"slug":     "second-event",
		"startsAt": "2027-02-11T10:00:00Z",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, activeCreateRec.Code)
	var second openapi.Event
	require.NoError(t, json.Unmarshal(activeCreateRec.Body.Bytes(), &second))

	slugPatchRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+second.Id.String(), map[string]any{
		"slug": "updated-second-event",
	}, adminCookie)
	require.Equal(t, http.StatusOK, slugPatchRec.Code)
	var patched openapi.Event
	require.NoError(t, json.Unmarshal(slugPatchRec.Body.Bytes(), &patched))
	assert.Equal(t, "updated-second-event", patched.Slug)

	slugConflictPatchRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+second.Id.String(), map[string]any{
		"slug": "custom-slug",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, slugConflictPatchRec.Code)
}

func TestEventsLifecycleAndArchive(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-life@events.test", "administrator")

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Digital Briefing",
		"startsAt":       "2027-03-01T02:00:00Z",
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/briefing",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var ev openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &ev))
	assert.Equal(t, openapi.EventStatusDraft, ev.Status)
	assert.Nil(t, ev.PublishedAt)

	pubRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	require.Equal(t, http.StatusOK, pubRec.Code)
	var published openapi.Event
	require.NoError(t, json.Unmarshal(pubRec.Body.Bytes(), &published))
	assert.Equal(t, openapi.EventStatusPublished, published.Status)
	require.NotNil(t, published.PublishedAt)
	origPublishedAt := *published.PublishedAt

	cancelRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status":             "cancelled",
		"cancellationReason": "Weather advisory",
	}, adminCookie)
	require.Equal(t, http.StatusOK, cancelRec.Code)
	var cancelled openapi.Event
	require.NoError(t, json.Unmarshal(cancelRec.Body.Bytes(), &cancelled))
	assert.Equal(t, openapi.EventStatusCancelled, cancelled.Status)
	require.NotNil(t, cancelled.PublishedAt)
	assert.True(t, origPublishedAt.Equal(*cancelled.PublishedAt))
	require.NotNil(t, cancelled.CancelledAt)
	require.NotNil(t, cancelled.CancellationReason)
	assert.Equal(t, "Weather advisory", *cancelled.CancellationReason)

	archRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+ev.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, archRec.Code)
	var archived openapi.Event
	require.NoError(t, json.Unmarshal(archRec.Body.Bytes(), &archived))
	assert.Equal(t, openapi.EventStatusCancelled, archived.Status)
	assert.NotNil(t, archived.ArchivedAt)

	archivedStatusRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, archivedStatusRec.Code)

	defaultListRec := doJSON(env.router, http.MethodGet, "/api/v1/events", nil, adminCookie)
	require.Equal(t, http.StatusOK, defaultListRec.Code)
	var defaultList openapi.EventListResponse
	require.NoError(t, json.Unmarshal(defaultListRec.Body.Bytes(), &defaultList))
	assert.Equal(t, int64(0), defaultList.TotalItems)

	archivedListRec := doJSON(env.router, http.MethodGet, "/api/v1/events?archived=true", nil, adminCookie)
	require.Equal(t, http.StatusOK, archivedListRec.Code)
	var archivedList openapi.EventListResponse
	require.NoError(t, json.Unmarshal(archivedListRec.Body.Bytes(), &archivedList))
	assert.Equal(t, int64(1), archivedList.TotalItems)

	restRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+ev.Id.String()+"/restore", nil, adminCookie)
	require.Equal(t, http.StatusOK, restRec.Code)
	var restored openapi.Event
	require.NoError(t, json.Unmarshal(restRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.EventStatusCancelled, restored.Status)
	assert.Nil(t, restored.ArchivedAt)

	repubRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	require.Equal(t, http.StatusOK, repubRec.Code)
	var repub openapi.Event
	require.NoError(t, json.Unmarshal(repubRec.Body.Bytes(), &repub))
	assert.Equal(t, openapi.EventStatusPublished, repub.Status)
	assert.Nil(t, repub.CancelledAt)
	assert.Nil(t, repub.CancellationReason)
	require.NotNil(t, repub.PublishedAt)
	assert.True(t, origPublishedAt.Equal(*repub.PublishedAt))

	draftRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "draft",
	}, adminCookie)
	require.Equal(t, http.StatusOK, draftRec.Code)
	var backToDraft openapi.Event
	require.NoError(t, json.Unmarshal(draftRec.Body.Bytes(), &backToDraft))
	assert.Equal(t, openapi.EventStatusDraft, backToDraft.Status)
	assert.Nil(t, backToDraft.CancelledAt)
	assert.Nil(t, backToDraft.CancellationReason)
}

func TestEventsTaxonomyRulesAndUsageCounts(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-tax@events.test", "administrator")

	// Seed article category, event category, and tags
	artCatRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "News",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, artCatRec.Code)
	var artCat openapi.Category
	require.NoError(t, json.Unmarshal(artCatRec.Body.Bytes(), &artCat))

	evCatRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Workshops",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, evCatRec.Code)
	var evCat openapi.Category
	require.NoError(t, json.Unmarshal(evCatRec.Body.Bytes(), &evCat))

	tagRec := doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Digital",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, tagRec.Code)
	var tag openapi.Tag
	require.NoError(t, json.Unmarshal(tagRec.Body.Bytes(), &tag))

	// Reject article category on event
	badCatRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "Wrong Category",
		"startsAt":   "2027-04-01T02:00:00Z",
		"categoryId": artCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badCatRec.Code)

	// Create event with event category + tag
	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "Workshop Session",
		"startsAt":   "2027-04-01T02:00:00Z",
		"categoryId": evCat.Id.String(),
		"tagIds":     []string{tag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var ev openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &ev))

	// Taxonomy usage counts reflect real event attachments
	getCatRec := doJSON(env.router, http.MethodGet, "/api/v1/categories/"+evCat.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getCatRec.Code)
	var fetchedCat openapi.Category
	require.NoError(t, json.Unmarshal(getCatRec.Body.Bytes(), &fetchedCat))
	assert.Equal(t, int64(1), fetchedCat.UsageCount)

	getTagRec := doJSON(env.router, http.MethodGet, "/api/v1/tags/"+tag.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getTagRec.Code)
	var fetchedTag openapi.Tag
	require.NoError(t, json.Unmarshal(getTagRec.Body.Bytes(), &fetchedTag))
	assert.Equal(t, int64(1), fetchedTag.UsageCount)

	// Archive category & tag
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/categories/"+evCat.Id.String()+"/archive", nil, adminCookie).Code)
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/tags/"+tag.Id.String()+"/archive", nil, adminCookie).Code)

	// Reject newly assigning archived category/tag on new event
	newArchivedCatRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "New With Archived Cat",
		"startsAt":   "2027-04-02T02:00:00Z",
		"categoryId": evCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, newArchivedCatRec.Code)

	newArchivedTagRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "New With Archived Tag",
		"startsAt": "2027-04-02T02:00:00Z",
		"tagIds":   []string{tag.Id.String()},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, newArchivedTagRec.Code)

	// Updating existing event preserving its archived attachments succeeds
	keepRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"title":      "Workshop Session Updated",
		"categoryId": evCat.Id.String(),
		"tagIds":     []string{tag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusOK, keepRec.Code)
	var updated openapi.Event
	require.NoError(t, json.Unmarshal(keepRec.Body.Bytes(), &updated))
	assert.Equal(t, "Workshop Session Updated", updated.Title)
	require.NotNil(t, updated.Category)
	assert.Equal(t, openapi.CategoryStatusArchived, updated.Category.Status)
	require.Len(t, updated.Tags, 1)
	assert.Equal(t, openapi.CategoryStatusArchived, updated.Tags[0].Status)
}

func TestPublicEventsEndpoints(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-pub@events.test", "administrator")

	catRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Briefings",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, catRec.Code)
	var cat openapi.Category
	require.NoError(t, json.Unmarshal(catRec.Body.Bytes(), &cat))

	tagRec := doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Public Policy",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, tagRec.Code)
	var tag openapi.Tag
	require.NoError(t, json.Unmarshal(tagRec.Body.Bytes(), &tag))

	past := time.Now().UTC().Add(-72 * time.Hour).Format(time.RFC3339)
	soon := time.Now().UTC().Add(48 * time.Hour).Format(time.RFC3339)
	later := time.Now().UTC().Add(120 * time.Hour).Format(time.RFC3339)

	// Draft (must NOT appear publicly)
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Secret Draft",
		"slug":     "secret-draft",
		"startsAt": soon,
	}, adminCookie).Code)

	// Archived published (must NOT appear publicly)
	archCreate := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Archived Public",
		"slug":           "archived-public",
		"startsAt":       soon,
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/archived",
		"status":         "published",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, archCreate.Code)
	var archEv openapi.Event
	require.NoError(t, json.Unmarshal(archCreate.Body.Bytes(), &archEv))
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/events/"+archEv.Id.String()+"/archive", nil, adminCookie).Code)

	// Past published
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Past Briefing",
		"slug":           "past-briefing",
		"startsAt":       past,
		"attendanceMode": "in_person",
		"venueName":      "Auditorium",
		"categoryId":     cat.Id.String(),
		"tagIds":         []string{tag.Id.String()},
		"status":         "published",
	}, adminCookie).Code)

	// Upcoming soon published
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Upcoming Soon",
		"slug":           "upcoming-soon",
		"startsAt":       soon,
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/soon",
		"categoryId":     cat.Id.String(),
		"status":         "published",
	}, adminCookie).Code)

	// Upcoming later cancelled
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":              "Upcoming Cancelled",
		"slug":               "upcoming-cancelled",
		"startsAt":           later,
		"attendanceMode":     "online",
		"onlineUrl":          "https://meet.example.go.id/later",
		"status":             "cancelled",
		"cancellationReason": "Rescheduled",
	}, adminCookie).Code)

	allRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events", nil, nil)
	require.Equal(t, http.StatusOK, allRec.Code)
	var allResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(allRec.Body.Bytes(), &allResp))
	assert.Equal(t, int64(3), allResp.TotalItems)
	assert.Equal(t, "upcoming-cancelled", allResp.Items[0].Slug)
	assert.Equal(t, "upcoming-soon", allResp.Items[1].Slug)
	assert.Equal(t, "past-briefing", allResp.Items[2].Slug)

	pagedRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?page=2&pageSize=2", nil, nil)
	require.Equal(t, http.StatusOK, pagedRec.Code)
	var pagedResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(pagedRec.Body.Bytes(), &pagedResp))
	assert.Equal(t, int32(2), pagedResp.Page)
	assert.Equal(t, int32(2), pagedResp.PageSize)
	assert.Equal(t, int32(2), pagedResp.TotalPages)
	assert.Equal(t, int64(3), pagedResp.TotalItems)
	require.Len(t, pagedResp.Items, 1)
	assert.Equal(t, "past-briefing", pagedResp.Items[0].Slug)

	upRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?timeframe=upcoming", nil, nil)
	require.Equal(t, http.StatusOK, upRec.Code)
	var upResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(upRec.Body.Bytes(), &upResp))
	assert.Equal(t, int64(2), upResp.TotalItems)
	assert.Equal(t, "upcoming-soon", upResp.Items[0].Slug)
	assert.Equal(t, "upcoming-cancelled", upResp.Items[1].Slug)

	pastRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?timeframe=past", nil, nil)
	require.Equal(t, http.StatusOK, pastRec.Code)
	var pastResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(pastRec.Body.Bytes(), &pastResp))
	assert.Equal(t, int64(1), pastResp.TotalItems)
	assert.Equal(t, "past-briefing", pastResp.Items[0].Slug)

	filterRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?categorySlug=briefings&tagSlug=public-policy", nil, nil)
	require.Equal(t, http.StatusOK, filterRec.Code)
	var filterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(filterRec.Body.Bytes(), &filterResp))
	assert.Equal(t, int64(1), filterResp.TotalItems)
	assert.Equal(t, "past-briefing", filterResp.Items[0].Slug)

	missingSlugFilterRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?categorySlug=does-not-exist", nil, nil)
	require.Equal(t, http.StatusOK, missingSlugFilterRec.Code)
	var missingSlugFilterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(missingSlugFilterRec.Body.Bytes(), &missingSlugFilterResp))
	assert.Equal(t, int64(0), missingSlugFilterResp.TotalItems)
	assert.Empty(t, missingSlugFilterResp.Items)

	searchRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?attendanceMode=online&search=cancelled", nil, nil)
	require.Equal(t, http.StatusOK, searchRec.Code)
	var searchResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(searchRec.Body.Bytes(), &searchResp))
	assert.Equal(t, int64(1), searchResp.TotalItems)
	assert.Equal(t, "upcoming-cancelled", searchResp.Items[0].Slug)

	adminFilterRec := doJSON(env.router, http.MethodGet, "/api/v1/events?status=published&attendanceMode=online&categoryId="+cat.Id.String()+"&search=upcoming&page=1&pageSize=1", nil, adminCookie)
	require.Equal(t, http.StatusOK, adminFilterRec.Code)
	var adminFilterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(adminFilterRec.Body.Bytes(), &adminFilterResp))
	assert.Equal(t, int64(1), adminFilterResp.TotalItems)
	require.Len(t, adminFilterResp.Items, 1)
	assert.Equal(t, "upcoming-soon", adminFilterResp.Items[0].Slug)

	detailRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events/upcoming-soon", nil, nil)
	require.Equal(t, http.StatusOK, detailRec.Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/secret-draft", nil, nil).Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/archived-public", nil, nil).Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/does-not-exist", nil, nil).Code)
}
