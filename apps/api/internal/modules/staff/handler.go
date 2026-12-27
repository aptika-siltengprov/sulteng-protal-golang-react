package staff

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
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
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions[StaffMember]{
		SessionMgr:       h.sessionMgr,
		Now:              h.now(),
		Lookup:           h.service.AuthenticateAdmin,
		IsUnauthorized:   func(err error) bool { return errors.Is(err, ErrUnauthorized) },
		IsPasswordChange: func(err error) bool { return errors.Is(err, ErrPasswordChangeRequired) },
		IsForbidden:      func(err error) bool { return errors.Is(err, ErrForbidden) },
		ForbiddenDetail:  "Administrator access required.",
	})
}

func toStaffMemberDetail(m StaffMember) (openapi.StaffMemberDetail, error) {
	id, err := httpserver.ParseUUID(m.ID, "staff member id")
	if err != nil {
		return openapi.StaffMemberDetail{}, err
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

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Staff Member not found.", instance)
}
