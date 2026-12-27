package taxonomy

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/jsonfield"
)

type Handler struct {
	service    *Service
	sessionMgr *scs.SessionManager
	now        func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager) *Handler {
	return &Handler{
		service:    service,
		sessionMgr: sessionMgr,
		now:        time.Now,
	}
}

func (h *Handler) authenticate(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions[StaffIdentity]{
		SessionMgr:       h.sessionMgr,
		Now:              h.now(),
		Lookup:           h.service.Authenticate,
		IsUnauthorized:   func(err error) bool { return errors.Is(err, ErrUnauthorized) },
		IsPasswordChange: func(err error) bool { return errors.Is(err, ErrPasswordChangeRequired) },
	})
}

func (h *Handler) requireManager(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil || prob != nil {
		return StaffIdentity{}, prob, err
	}
	if !identity.CanManageTaxonomy() {
		p := httpserver.ForbiddenProblem("Administrator or operator access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

func validateNameSlugPatch(name, slug jsonfield.NullableString, instance string) *openapi.ProblemDetails {
	if name.Set && name.Null {
		p := httpserver.ValidationProblem("Name cannot be null.", instance)
		return &p
	}
	if slug.Set && slug.Null {
		p := httpserver.ValidationProblem("Slug cannot be null.", instance)
		return &p
	}
	return nil
}
