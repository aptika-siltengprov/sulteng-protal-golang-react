package taxonomy

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	platformsession "gov-portal/api/internal/platform/session"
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
	identity, ok, err := platformsession.Authenticate(ctx, h.sessionMgr, h.now(), func(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
		id, authErr := h.service.Authenticate(ctx, staffID, sessionVersion)
		if errors.Is(authErr, ErrUnauthorized) {
			return StaffIdentity{}, platformauth.ErrUnauthorized
		}
		return id, authErr
	})
	if err != nil {
		if errors.Is(err, platformauth.ErrUnauthorized) {
			p := unauthorizedProblem()
			return StaffIdentity{}, &p, nil
		}
		if errors.Is(err, ErrPasswordChangeRequired) {
			p := passwordChangeRequiredProblem()
			return StaffIdentity{}, &p, nil
		}
		return StaffIdentity{}, nil, err
	}
	if !ok {
		p := unauthorizedProblem()
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

func (h *Handler) requireManager(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil || prob != nil {
		return StaffIdentity{}, prob, err
	}
	if !identity.CanManageTaxonomy() {
		p := forbiddenProblem("Administrator or operator access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

func unauthorizedProblem() openapi.ProblemDetails {
	return httpserver.UnauthorizedProblem()
}

func forbiddenProblem(detail string) openapi.ProblemDetails {
	return httpserver.ForbiddenProblem(detail)
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	return httpserver.PasswordChangeRequiredProblem()
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ValidationProblem(detail, instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ConflictProblem(detail, instance)
}
