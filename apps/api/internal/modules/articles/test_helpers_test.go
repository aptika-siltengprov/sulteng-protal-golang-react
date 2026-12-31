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

type articlesEventReaderAdapter struct {
	service *events.Service
}

func (a articlesEventReaderAdapter) ListPublicByIDs(ctx context.Context, ids []string) ([]articles.EmbeddedEvent, error) {
	items, err := a.service.ListPublicByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.EmbeddedEvent, 0, len(items))
	for _, ev := range items {
		rundown := make([]articles.EventRundownItem, 0, len(ev.Rundown))
		for _, item := range ev.Rundown {
			rundown = append(rundown, articles.EventRundownItem{
				Time:    item.Time,
				Title:   item.Title,
				Speaker: item.Speaker,
				Note:    item.Note,
			})
		}
		speakers := make([]articles.EventSpeaker, 0, len(ev.Speakers))
		for _, item := range ev.Speakers {
			speakers = append(speakers, articles.EventSpeaker{
				Name:        item.Name,
				Role:        item.Role,
				Institution: item.Institution,
			})
		}
		tags := make([]articles.TaxonomyRef, 0, len(ev.Tags))
		for _, t := range ev.Tags {
			tags = append(tags, articles.TaxonomyRef{ID: t.ID, Name: t.Name, Slug: t.Slug, ArchivedAt: t.ArchivedAt})
		}
		embedded := articles.EmbeddedEvent{
			ID:                 ev.ID,
			Title:              ev.Title,
			Slug:               ev.Slug,
			Summary:            ev.Summary,
			Description:        ev.Description,
			StartsAt:           ev.StartsAt,
			EndsAt:             ev.EndsAt,
			IsAllDay:           ev.IsAllDay,
			Timezone:           ev.Timezone,
			AttendanceMode:     ev.AttendanceMode,
			VenueName:          ev.VenueName,
			VenueAddress:       ev.VenueAddress,
			OnlineUrl:          ev.OnlineUrl,
			Organizer:          ev.Organizer,
			CoverImageUrl:      ev.CoverImageUrl,
			ContactInfo:        ev.ContactInfo,
			RegistrationUrl:    ev.RegistrationUrl,
			Featured:           ev.Featured,
			FeeLabel:           ev.FeeLabel,
			Regency:            ev.Regency,
			ImageAlt:           ev.ImageAlt,
			Capacity:           ev.Capacity,
			RegisteredCount:    ev.RegisteredCount,
			Rundown:            rundown,
			Speakers:           speakers,
			Requirements:       ev.Requirements,
			Benefits:           ev.Benefits,
			RelatedArticleID:   ev.RelatedArticleID,
			CategoryID:         ev.CategoryID,
			Tags:               tags,
			Status:             ev.Status,
			PublishedAt:        ev.PublishedAt,
			CancelledAt:        ev.CancelledAt,
			CancellationReason: ev.CancellationReason,
			ArchivedAt:         ev.ArchivedAt,
			CreatedBy:          ev.CreatedBy,
			UpdatedBy:          ev.UpdatedBy,
			CreatedAt:          ev.CreatedAt,
			UpdatedAt:          ev.UpdatedAt,
		}
		if ev.Category != nil {
			catCopy := articles.TaxonomyRef{ID: ev.Category.ID, Name: ev.Category.Name, Slug: ev.Category.Slug, ArchivedAt: ev.Category.ArchivedAt}
			embedded.Category = &catCopy
		}
		if ev.RelatedArticle != nil {
			embedded.RelatedArticle = &articles.EventRelatedArticleRef{
				ID:    ev.RelatedArticle.ID,
				Slug:  ev.RelatedArticle.Slug,
				Title: ev.RelatedArticle.Title,
			}
		}
		out = append(out, embedded)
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

	eventsSvc := events.NewService(eventsRepo, eventsStaffAuthAdapter{repo: staffRepo}, eventsTaxonomyAdapter{repo: taxonomyRepo}, nil)
	articlesSvc := articles.NewService(
		articlesRepo,
		articlesStaffAuthAdapter{repo: staffRepo},
		articlesTaxonomyAdapter{repo: taxonomyRepo},
		articles.WithEventReader(articlesEventReaderAdapter{service: eventsSvc}),
	)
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
		settingsStubHandler
		navigationStubHandler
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
