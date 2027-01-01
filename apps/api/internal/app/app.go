package app

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"gov-portal/api/internal/gen/db"
	"gov-portal/api/internal/gen/openapi"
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
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/storage"
)

type healthServer interface {
	GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error)
}

type settingsServer interface {
	GetSiteSettings(context.Context, openapi.GetSiteSettingsRequestObject) (openapi.GetSiteSettingsResponseObject, error)
	UpdateSiteSettings(context.Context, openapi.UpdateSiteSettingsRequestObject) (openapi.UpdateSiteSettingsResponseObject, error)
}

type navigationServer interface {
	GetPublicNavigation(context.Context, openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error)
	GetAdminNavigation(context.Context, openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error)
	UpdateAdminNavigation(context.Context, openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error)
}

type uploadsServer interface {
	PostUpload(context.Context, openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error)
}

type noopOptionalServer struct{}

func (noopOptionalServer) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

func (noopOptionalServer) GetSiteSettings(context.Context, openapi.GetSiteSettingsRequestObject) (openapi.GetSiteSettingsResponseObject, error) {
	return openapi.GetSiteSettings200JSONResponse{}, nil
}

func (noopOptionalServer) UpdateSiteSettings(context.Context, openapi.UpdateSiteSettingsRequestObject) (openapi.UpdateSiteSettingsResponseObject, error) {
	return openapi.UpdateSiteSettings200JSONResponse{}, nil
}

func (noopOptionalServer) GetPublicNavigation(context.Context, openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error) {
	return openapi.GetPublicNavigation200JSONResponse{}, nil
}

func (noopOptionalServer) GetAdminNavigation(context.Context, openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error) {
	return openapi.GetAdminNavigation200JSONResponse{}, nil
}

func (noopOptionalServer) UpdateAdminNavigation(context.Context, openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error) {
	return openapi.UpdateAdminNavigation200JSONResponse{}, nil
}

func (noopOptionalServer) PostUpload(context.Context, openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	return openapi.PostUpload201JSONResponse{}, nil
}

type (
	authHandler     = auth.Handler
	staffHandler    = staff.Handler
	taxonomyHandler = taxonomy.Handler
	eventsHandler   = events.Handler
	articlesHandler = articles.Handler
)

type apiServer struct {
	healthServer
	*authHandler
	*staffHandler
	*taxonomyHandler
	*eventsHandler
	*articlesHandler
	settingsServer
	navigationServer
	uploadsServer
}

type Options struct {
	DB                   db.DBTX
	Pool                 *pgxpool.Pool
	Logger               *slog.Logger
	SessionManager       *scs.SessionManager
	SessionLifetime      time.Duration
	FileStore            storage.Storage
	UploadsHandler       http.Handler
	OpenAPISpecPath      string
	EnableDocs           bool
	AppVersion           string
	TaxonomyUsageChecker taxonomy.UsageChecker
	Clock                func() time.Time
}

type App struct {
	Router         http.Handler
	StaffRepo      *staff.Repository
	TaxonomyRepo   *taxonomy.Repository
	EventsRepo     *events.Repository
	ArticlesRepo   *articles.Repository
	PasswordHasher *platformauth.Argon2idHasher
}

func New(opts Options) *App {
	staffRepo := staff.NewRepository(opts.DB)
	passwordHasher := platformauth.NewArgon2idHasher()

	staffSvcOpts := []staff.ServiceOption{staff.WithPasswordHasher(passwordHasher)}
	authSvcOpts := []auth.ServiceOption{
		auth.WithPasswordHasher(passwordHasher),
		auth.WithPasswordChanger(staffReaderAdapter{repo: staffRepo}),
	}
	authHandlerOpts := []auth.HandlerOption{
		auth.WithLoginRecorder(staffReaderAdapter{repo: staffRepo}),
	}
	staffHandlerOpts := []staff.HandlerOption{}

	if opts.SessionLifetime > 0 {
		authHandlerOpts = append(authHandlerOpts, auth.WithSessionLifetime(opts.SessionLifetime))
	}
	if opts.Clock != nil {
		staffSvcOpts = append(staffSvcOpts, staff.WithServiceClock(opts.Clock))
		authSvcOpts = append(authSvcOpts, auth.WithServiceClock(opts.Clock))
		authHandlerOpts = append(authHandlerOpts, auth.WithClock(opts.Clock))
		staffHandlerOpts = append(staffHandlerOpts, staff.WithClock(opts.Clock))
	}

	staffSvc := staff.NewService(staffRepo, staffSvcOpts...)
	staffAdapter := staffReaderAdapter{repo: staffRepo}
	authSvc := auth.NewService(staffAdapter, passwordHasher, authSvcOpts...)

	taxonomyRepo := taxonomy.NewRepository(opts.DB)
	eventsRepo := events.NewRepository(opts.DB)
	articlesRepo := articles.NewRepository(opts.DB)
	staffAuthenticator := platformauth.NewSessionAuthenticator(staffIdentityAdapter{repo: staffRepo})

	eventsSvc := events.NewService(
		eventsRepo,
		eventsTaxonomyAdapter{repo: taxonomyRepo},
		eventsArticleAdapter{repo: articlesRepo},
	)
	articlesSvc := articles.NewService(
		articlesRepo,
		articlesTaxonomyAdapter{repo: taxonomyRepo},
		articles.WithEventReader(articlesEventReaderAdapter{service: eventsSvc}),
	)

	usageChecker := opts.TaxonomyUsageChecker
	if usageChecker == nil {
		usageChecker = compositeUsageChecker{checkers: []taxonomy.UsageChecker{eventsRepo, articlesRepo}}
	}
	taxonomySvc := taxonomy.NewService(taxonomyRepo, usageChecker)

	var noop noopOptionalServer
	server := &apiServer{
		healthServer:     noop,
		authHandler:      auth.NewHandler(authSvc, opts.SessionManager, authHandlerOpts...),
		staffHandler:     staff.NewHandler(staffSvc, opts.SessionManager, staffAuthenticator, staffHandlerOpts...),
		taxonomyHandler:  taxonomy.NewHandler(taxonomySvc, opts.SessionManager, staffAuthenticator),
		eventsHandler:    events.NewHandler(eventsSvc, opts.SessionManager, staffAuthenticator),
		articlesHandler:  articles.NewHandler(articlesSvc, opts.SessionManager, staffAuthenticator),
		settingsServer:   noop,
		navigationServer: noop,
		uploadsServer:    noop,
	}

	if opts.Pool != nil {
		server.healthServer = health.NewHandler(opts.Pool, opts.AppVersion)
		settingsRepo := settings.NewRepository(opts.Pool)
		settingsSvc := settings.NewService(settingsRepo)
		server.settingsServer = settings.NewHandler(settingsSvc, opts.SessionManager, staffAuthenticator)

		navigationRepo := navigation.NewRepository(opts.Pool)
		navigationSvc := navigation.NewService(navigationRepo)
		server.navigationServer = navigation.NewHandler(navigationSvc, opts.SessionManager, staffAuthenticator)
	}

	if opts.FileStore != nil {
		uploadsSvc := uploads.NewService(opts.FileStore)
		server.uploadsServer = uploads.NewHandler(uploadsSvc, opts.SessionManager, staffAuthenticator)
	}

	router := httpserver.NewRouter(httpserver.Options{
		Logger:          opts.Logger,
		SessionManager:  opts.SessionManager,
		OpenAPISpecPath: opts.OpenAPISpecPath,
		EnableDocs:      opts.EnableDocs,
		StrictServer:    server,
		UploadsHandler:  opts.UploadsHandler,
	})

	return &App{
		Router:         router,
		StaffRepo:      staffRepo,
		TaxonomyRepo:   taxonomyRepo,
		EventsRepo:     eventsRepo,
		ArticlesRepo:   articlesRepo,
		PasswordHasher: passwordHasher,
	}
}
