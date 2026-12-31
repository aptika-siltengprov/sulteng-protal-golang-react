package httpserver

import (
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"runtime/debug"

	"github.com/alexedwards/scs/v2"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"gov-portal/api/internal/gen/openapi"
)

// Options configures the Chi HTTP router.
type Options struct {
	Logger          *slog.Logger
	SessionManager  *scs.SessionManager
	OpenAPISpecPath string
	EnableDocs      bool
	StrictServer    openapi.StrictServerInterface
	UploadsHandler  http.Handler
}

func recoverMiddleware(logger *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			defer func() {
				if rec := recover(); rec != nil {
					if rec == http.ErrAbortHandler {
						panic(rec)
					}
					if logger != nil {
						logger.Error("panic recovered",
							slog.String("request_id", middleware.GetReqID(r.Context())),
							slog.String("method", r.Method),
							slog.String("path", r.URL.Path),
							slog.String("panic", fmt.Sprint(rec)),
							slog.String("stack", string(debug.Stack())),
						)
					}
					WriteProblem(w, ProblemDetails{
						Type:     "https://gov-portal.local/problems/internal-error",
						Title:    "Internal Server Error",
						Status:   http.StatusInternalServerError,
						Detail:   "An unexpected error occurred.",
						Instance: r.URL.Path,
					})
				}
			}()
			next.ServeHTTP(w, r)
		})
	}
}

// NewRouter builds the Chi router with middleware, Scalar docs, and OpenAPI handlers.
func NewRouter(opts Options) http.Handler {
	r := chi.NewRouter()

	r.Use(middleware.RequestID)
	r.Use(SecurityHeaders)
	if opts.Logger != nil {
		r.Use(AccessLogger(opts.Logger))
	}
	r.Use(recoverMiddleware(opts.Logger))
	r.Use(crossOriginProtection().Handler)

	if opts.SessionManager != nil {
		r.Use(opts.SessionManager.LoadAndSave)
	}

	if opts.EnableDocs {
		r.Get("/api/openapi.yaml", OpenAPISpecHandler(opts.OpenAPISpecPath))
		r.Get("/api/docs", ScalarDocsHandler())
	}

	if opts.UploadsHandler != nil {
		r.Handle("/uploads/*", http.StripPrefix("/uploads", opts.UploadsHandler))
		r.Handle("/uploads", http.StripPrefix("/uploads", opts.UploadsHandler))
	}

	badRequestHandler := func(w http.ResponseWriter, r *http.Request, err error) {
		var maxBytesErr *http.MaxBytesError
		if errors.As(err, &maxBytesErr) {
			WriteProblem(w, ProblemDetails{
				Type:     "https://gov-portal.local/problems/payload-too-large",
				Title:    "Content Too Large",
				Status:   http.StatusRequestEntityTooLarge,
				Detail:   "Request body exceeds the maximum allowed size.",
				Instance: r.URL.Path,
			})
			return
		}
		WriteProblem(w, ProblemDetails{
			Type:     "https://gov-portal.local/problems/bad-request",
			Title:    "Bad Request",
			Status:   http.StatusBadRequest,
			Detail:   "The request body or parameters could not be parsed.",
			Instance: r.URL.Path,
		})
	}

	apiHandler := openapi.NewStrictHandlerWithOptions(
		opts.StrictServer,
		nil,
		openapi.StrictHTTPServerOptions{
			RequestErrorHandlerFunc: badRequestHandler,
			ResponseErrorHandlerFunc: func(w http.ResponseWriter, r *http.Request, err error) {
				if opts.Logger != nil {
					opts.Logger.Error("unhandled api error",
						slog.String("request_id", middleware.GetReqID(r.Context())),
						slog.String("path", r.URL.Path),
						slog.String("error", err.Error()),
					)
				}
				WriteProblem(w, ProblemDetails{
					Type:     "https://gov-portal.local/problems/internal-error",
					Title:    "Internal Server Error",
					Status:   http.StatusInternalServerError,
					Detail:   "An unexpected error occurred.",
					Instance: r.URL.Path,
				})
			},
		},
	)

	r.Route("/api/v1", func(v1 chi.Router) {
		v1.Use(func(next http.Handler) http.Handler {
			return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				limit := DefaultMaxBodyBytes
				if r.Method == http.MethodPost && r.URL.Path == "/api/v1/uploads" {
					limit = UploadMaxBodyBytes
				}
				if limit > 0 && r.Body != nil {
					r.Body = http.MaxBytesReader(w, r.Body, limit)
				}
				next.ServeHTTP(w, r)
			})
		})
		openapi.HandlerWithOptions(apiHandler, openapi.ChiServerOptions{
			BaseRouter:       v1,
			ErrorHandlerFunc: badRequestHandler,
		})
	})

	r.NotFound(func(w http.ResponseWriter, r *http.Request) {
		WriteProblem(w, ProblemDetails{
			Type:     "https://gov-portal.local/problems/not-found",
			Title:    "Not Found",
			Status:   http.StatusNotFound,
			Detail:   "The requested resource was not found.",
			Instance: r.URL.Path,
		})
	})

	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		WriteProblem(w, ProblemDetails{
			Type:     "https://gov-portal.local/problems/method-not-allowed",
			Title:    "Method Not Allowed",
			Status:   http.StatusMethodNotAllowed,
			Detail:   "The HTTP method is not allowed for this resource.",
			Instance: r.URL.Path,
		})
	})

	return r
}
