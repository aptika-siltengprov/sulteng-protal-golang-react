package health

import (
	"context"
	"time"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

// Pinger checks database reachability.
type Pinger interface {
	Ping(ctx context.Context) error
}

// Handler serves health check responses.
type Handler struct {
	pinger  Pinger
	version string
	now     func() time.Time
}

// NewHandler constructs a health Handler.
func NewHandler(pinger Pinger, version string) *Handler {
	return &Handler{
		pinger:  pinger,
		version: version,
		now:     func() time.Time { return time.Now().UTC() },
	}
}

// GetHealth implements the OpenAPI GET /api/v1/health operation.
func (h *Handler) GetHealth(ctx context.Context, _ openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	pingCtx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()

	if err := h.pinger.Ping(pingCtx); err != nil {
		return openapi.GetHealth503ApplicationProblemPlusJSONResponse(
			httpserver.ServiceUnavailableProblem("Database ping failed", "/api/v1/health"),
		), nil
	}

	version := h.version
	return openapi.GetHealth200JSONResponse{
		Status:    openapi.Ok,
		Database:  openapi.Up,
		Version:   &version,
		Timestamp: h.now(),
	}, nil
}
