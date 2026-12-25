package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/health"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/config"
	"gov-portal/api/internal/platform/db"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/logger"
	"gov-portal/api/internal/platform/session"
	"gov-portal/api/internal/platform/storage"
)

type (
	healthHandler   = health.Handler
	authHandler     = auth.Handler
	staffHandler    = staff.Handler
	taxonomyHandler = taxonomy.Handler
	eventsHandler   = events.Handler
	articlesHandler = articles.Handler
)

// apiServer composes module handlers implementing openapi.StrictServerInterface.
type apiServer struct {
	*healthHandler
	*authHandler
	*staffHandler
	*taxonomyHandler
	*eventsHandler
	*articlesHandler
}

type staffReaderAdapter struct {
	repo *staff.Repository
}

func toAuthStaffRecord(member staff.StaffMember, err error) (auth.StaffRecord, error) {
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return auth.StaffRecord{
		ID:                    member.ID,
		Email:                 member.Email,
		DisplayName:           member.DisplayName,
		PasswordHash:          member.PasswordHash,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
}

func (a staffReaderAdapter) GetByEmail(ctx context.Context, email string) (auth.StaffRecord, error) {
	member, err := a.repo.GetByEmail(ctx, email)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) GetByID(ctx context.Context, id string) (auth.StaffRecord, error) {
	member, err := a.repo.GetByID(ctx, id)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) ChangePassword(ctx context.Context, id string, expectedSessionVersion int, passwordHash string) (auth.StaffRecord, error) {
	member, err := a.repo.ChangePassword(ctx, id, expectedSessionVersion, passwordHash)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	return a.repo.UpdateLastLogin(ctx, id, at)
}

type taxonomyStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a taxonomyStaffAuthAdapter) GetByID(ctx context.Context, id string) (taxonomy.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return taxonomy.StaffIdentity{}, taxonomy.ErrNotFound
		}
		return taxonomy.StaffIdentity{}, err
	}
	return taxonomy.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
}

type eventsStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a eventsStaffAuthAdapter) GetByID(ctx context.Context, id string) (events.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return events.StaffIdentity{}, events.ErrNotFound
		}
		return events.StaffIdentity{}, err
	}
	return events.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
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

type articlesStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a articlesStaffAuthAdapter) GetByID(ctx context.Context, id string) (articles.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return articles.StaffIdentity{}, articles.ErrNotFound
		}
		return articles.StaffIdentity{}, err
	}
	return articles.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
}

type articlesTaxonomyAdapter struct {
	repo *taxonomy.Repository
}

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
		out = append(out, articles.TaxonomyRef{
			ID:         c.ID,
			Name:       c.Name,
			Slug:       c.Slug,
			ArchivedAt: c.ArchivedAt,
		})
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
	return articles.TaxonomyRef{
		ID:         tag.ID,
		Name:       tag.Name,
		Slug:       tag.Slug,
		ArchivedAt: tag.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]articles.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, articles.TaxonomyRef{
			ID:         t.ID,
			Name:       t.Name,
			Slug:       t.Slug,
			ArchivedAt: t.ArchivedAt,
		})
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

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		os.Exit(1)
	}
}

func run(ctx context.Context) error {
	cfg, err := config.Load()
	if err != nil {
		slog.New(slog.NewTextHandler(os.Stderr, nil)).Error("failed to load configuration", slog.String("error", err.Error()))
		return err
	}

	log := logger.New(cfg.AppEnv, cfg.LogLevel)
	log.Info("starting government portal api",
		slog.String("env", cfg.AppEnv),
		slog.String("version", cfg.AppVersion),
		slog.String("addr", cfg.Addr()),
	)

	pool, err := db.NewPoolWithOptions(ctx, cfg.DatabaseURL, db.PoolOptions{
		MaxConns: cfg.DBMaxConns,
		MinConns: cfg.DBMinConns,
	})
	if err != nil {
		log.Error("failed to initialize database pool", slog.String("error", err.Error()))
		return err
	}
	defer pool.Close()

	// Initialize shared platform dependencies (wired manually).
	if _, err := storage.NewLocal(cfg.StorageLocalDir, cfg.StoragePublicBaseURL); err != nil {
		log.Error("failed to initialize local storage", slog.String("error", err.Error()))
		return err
	}

	sessionMgr, stopSessionCleanup := session.NewManager(pool, cfg.SessionCookieName, cfg.SessionRememberLifetime(), cfg.SessionCookieSecure)
	defer stopSessionCleanup()

	staffRepo := staff.NewRepository(pool)
	passwordHasher := platformauth.NewArgon2idHasher()
	staffSvc := staff.NewService(staffRepo, staff.WithPasswordHasher(passwordHasher))
	staffAdapter := staffReaderAdapter{repo: staffRepo}
	authSvc := auth.NewService(
		staffAdapter,
		passwordHasher,
		auth.WithPasswordHasher(passwordHasher),
		auth.WithPasswordChanger(staffAdapter),
	)

	taxonomyRepo := taxonomy.NewRepository(pool)
	eventsRepo := events.NewRepository(pool)
	articlesRepo := articles.NewRepository(pool)
	eventsSvc := events.NewService(
		eventsRepo,
		eventsStaffAuthAdapter{repo: staffRepo},
		eventsTaxonomyAdapter{repo: taxonomyRepo},
	)
	articlesSvc := articles.NewService(
		articlesRepo,
		articlesStaffAuthAdapter{repo: staffRepo},
		articlesTaxonomyAdapter{repo: taxonomyRepo},
	)

	taxonomySvc := taxonomy.NewService(
		taxonomyRepo,
		taxonomyStaffAuthAdapter{repo: staffRepo},
		compositeUsageChecker{checkers: []taxonomy.UsageChecker{eventsRepo, articlesRepo}},
	)

	server := &apiServer{
		healthHandler: health.NewHandler(pool, cfg.AppVersion),
		authHandler: auth.NewHandler(
			authSvc,
			sessionMgr,
			auth.WithSessionLifetime(cfg.SessionLifetime()),
			auth.WithLoginRecorder(staffAdapter),
		),
		staffHandler:    staff.NewHandler(staffSvc, sessionMgr),
		taxonomyHandler: taxonomy.NewHandler(taxonomySvc, sessionMgr),
		eventsHandler:   events.NewHandler(eventsSvc, sessionMgr),
		articlesHandler: articles.NewHandler(articlesSvc, sessionMgr),
	}

	router := httpserver.NewRouter(httpserver.Options{
		Logger:          log,
		SessionManager:  sessionMgr,
		OpenAPISpecPath: cfg.OpenAPISpecPath,
		EnableDocs:      !cfg.IsProduction(),
		StrictServer:    server,
	})

	httpSrv := &http.Server{
		Addr:              cfg.Addr(),
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	errCh := make(chan error, 1)
	go func() {
		if err := httpSrv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	select {
	case err := <-errCh:
		log.Error("http server error", slog.String("error", err.Error()))
		return err
	case <-ctx.Done():
		log.Info("shutting down gracefully")
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := httpSrv.Shutdown(shutdownCtx); err != nil {
		log.Error("graceful shutdown failed", slog.String("error", err.Error()))
		return err
	}
	log.Info("server stopped")
	return nil
}
