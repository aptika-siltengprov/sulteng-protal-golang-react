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

	"gov-portal/api/internal/app"
	"gov-portal/api/internal/modules/uploads"
	"gov-portal/api/internal/platform/config"
	"gov-portal/api/internal/platform/db"
	"gov-portal/api/internal/platform/logger"
	"gov-portal/api/internal/platform/session"
	"gov-portal/api/internal/platform/storage"
)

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

	fileStore, err := storage.NewLocal(cfg.StorageLocalDir, cfg.StoragePublicBaseURL)
	if err != nil {
		log.Error("failed to initialize local storage", slog.String("error", err.Error()))
		return err
	}

	sessionMgr, stopSessionCleanup := session.NewManager(pool, cfg.SessionCookieName, cfg.SessionRememberLifetime(), cfg.SessionCookieSecure)
	defer stopSessionCleanup()

	staticUploadsHandler, err := uploads.StaticHandler(cfg.StorageLocalDir)
	if err != nil {
		log.Error("failed to initialize uploads static handler", slog.String("error", err.Error()))
		return err
	}

	application := app.New(app.Options{
		DB:              pool,
		Pool:            pool,
		Logger:          log,
		SessionManager:  sessionMgr,
		SessionLifetime: cfg.SessionLifetime(),
		FileStore:       fileStore,
		UploadsHandler:  staticUploadsHandler,
		OpenAPISpecPath: cfg.OpenAPISpecPath,
		EnableDocs:      !cfg.IsProduction(),
		AppVersion:      cfg.AppVersion,
	})

	httpSrv := &http.Server{
		Addr:              cfg.Addr(),
		Handler:           application.Router,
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
