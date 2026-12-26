package staff

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	platformsession "gov-portal/api/internal/platform/session"
)

type HandlerOption func(*Handler)

func WithClock(now func() time.Time) HandlerOption {
	return func(h *Handler) {
		if now != nil {
			h.now = now
		}
	}
}

type Handler struct {
	service    *Service
	sessionMgr *scs.SessionManager
	now        func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, opts ...HandlerOption) *Handler {
	h := &Handler{
		service:    service,
		sessionMgr: sessionMgr,
		now:        time.Now,
	}
	for _, opt := range opts {
		opt(h)
	}
	return h
}

func (h *Handler) requireAdmin(ctx context.Context) (StaffMember, *openapi.ProblemDetails, error) {
	actor, ok, err := platformsession.Authenticate(ctx, h.sessionMgr, h.now(), func(ctx context.Context, staffID string, sessionVersion int) (StaffMember, error) {
		m, authErr := h.service.AuthenticateAdmin(ctx, staffID, sessionVersion)
		if errors.Is(authErr, ErrUnauthorized) {
			return StaffMember{}, platformauth.ErrUnauthorized
		}
		return m, authErr
	})
	if err != nil {
		if errors.Is(err, platformauth.ErrUnauthorized) {
			p := unauthorizedProblem()
			return StaffMember{}, &p, nil
		}
		if errors.Is(err, ErrPasswordChangeRequired) {
			p := passwordChangeRequiredProblem()
			return StaffMember{}, &p, nil
		}
		if errors.Is(err, ErrForbidden) {
			p := forbiddenProblem()
			return StaffMember{}, &p, nil
		}
		return StaffMember{}, nil, err
	}
	if !ok {
		p := unauthorizedProblem()
		return StaffMember{}, &p, nil
	}
	return actor, nil, nil
}

func toStaffMemberDetail(m StaffMember) (openapi.StaffMemberDetail, error) {
	var id openapi_types.UUID
	if err := id.UnmarshalText([]byte(m.ID)); err != nil {
		return openapi.StaffMemberDetail{}, fmt.Errorf("parse staff member id: %w", err)
	}

	roles := make([]openapi.StaffRole, 0, len(m.Roles))
	for _, r := range m.Roles {
		roles = append(roles, openapi.StaffRole(r))
	}

	return openapi.StaffMemberDetail{
		Id:                        id,
		Email:                     openapi_types.Email(m.Email),
		DisplayName:               m.DisplayName,
		Roles:                     roles,
		Status:                    openapi.StaffStatus(m.Status()),
		IsActive:                  m.IsActive,
		MustChangePassword:        m.MustChangePassword,
		TempPasswordExpiresAt:     m.TempPasswordExpiresAt,
		ResetRequiredBeforeEnable: m.ResetRequiredBeforeEnable,
		LastLoginAt:               m.LastLoginAt,
		DeletedAt:                 m.DeletedAt,
		CreatedAt:                 m.CreatedAt,
		UpdatedAt:                 m.UpdatedAt,
	}, nil
}

func isConflictError(err error) bool {
	return errors.Is(err, ErrEmailTaken) ||
		errors.Is(err, ErrSelfDisable) ||
		errors.Is(err, ErrSelfDelete) ||
		errors.Is(err, ErrSelfRoleChange) ||
		errors.Is(err, ErrSelfPasswordReset) ||
		errors.Is(err, ErrLastActiveAdmin) ||
		errors.Is(err, ErrResetRequiredToEnable) ||
		errors.Is(err, ErrAlreadyDeleted) ||
		errors.Is(err, ErrNotDeleted)
}

func unauthorizedProblem() openapi.ProblemDetails {
	return httpserver.UnauthorizedProblem()
}

func forbiddenProblem() openapi.ProblemDetails {
	return httpserver.ForbiddenProblem("Administrator access required.")
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	return httpserver.PasswordChangeRequiredProblem()
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ValidationProblem(detail, instance)
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Staff Member not found.", instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ConflictProblem(detail, instance)
}
