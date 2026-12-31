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
	"gov-portal/api/internal/modules/navigation"
	"gov-portal/api/internal/modules/settings"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/modules/uploads"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/config"
	"gov-portal/api/internal/platform/db"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/logger"
	"gov-portal/api/internal/platform/session"
	"gov-portal/api/internal/platform/storage"
)

type (
	healthHandler     = health.Handler
	authHandler       = auth.Handler
	staffHandler      = staff.Handler
	taxonomyHandler   = taxonomy.Handler
	eventsHandler     = events.Handler
	articlesHandler   = articles.Handler
	settingsHandler   = settings.Handler
	navigationHandler = navigation.Handler
	uploadsHandler    = uploads.Handler
)

// apiServer composes module handlers implementing openapi.StrictServerInterface.
type apiServer struct {
	*healthHandler
	*authHandler
	*staffHandler
	*taxonomyHandler
	*eventsHandler
	*articlesHandler
	*settingsHandler
	*navigationHandler
	*uploadsHandler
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
	fileStore, err := storage.NewLocal(cfg.StorageLocalDir, cfg.StoragePublicBaseURL)
	if err != nil {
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
		eventsArticleAdapter{repo: articlesRepo},
	)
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
	settingsRepo := settings.NewRepository(pool)
	settingsSvc := settings.NewService(settingsRepo, settingsStaffAuthAdapter{repo: staffRepo})
	navigationRepo := navigation.NewRepository(pool)
	navigationSvc := navigation.NewService(navigationRepo, navigationStaffAuthAdapter{repo: staffRepo})
	uploadsSvc := uploads.NewService(uploadsStaffAuthAdapter{repo: staffRepo}, fileStore)

	server := &apiServer{
		healthHandler: health.NewHandler(pool, cfg.AppVersion),
		authHandler: auth.NewHandler(
			authSvc,
			sessionMgr,
			auth.WithSessionLifetime(cfg.SessionLifetime()),
			auth.WithLoginRecorder(staffAdapter),
		),
		staffHandler:      staff.NewHandler(staffSvc, sessionMgr),
		taxonomyHandler:   taxonomy.NewHandler(taxonomySvc, sessionMgr),
		eventsHandler:     events.NewHandler(eventsSvc, sessionMgr),
		articlesHandler:   articles.NewHandler(articlesSvc, sessionMgr),
		settingsHandler:   settings.NewHandler(settingsSvc, sessionMgr),
		navigationHandler: navigation.NewHandler(navigationSvc, sessionMgr),
		uploadsHandler:    uploads.NewHandler(uploadsSvc, sessionMgr),
	}

	staticUploadsHandler, err := uploads.StaticHandler(cfg.StorageLocalDir)
	if err != nil {
		log.Error("failed to initialize uploads static handler", slog.String("error", err.Error()))
		return err
	}

	router := httpserver.NewRouter(httpserver.Options{
		Logger:          log,
		SessionManager:  sessionMgr,
		OpenAPISpecPath: cfg.OpenAPISpecPath,
		EnableDocs:      !cfg.IsProduction(),
		StrictServer:    server,
		UploadsHandler:  staticUploadsHandler,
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
