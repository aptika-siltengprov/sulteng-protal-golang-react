package staff

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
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
	service       *Service
	sessionMgr    *scs.SessionManager
	authenticator *platformauth.SessionAuthenticator
	now           func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, authenticator *platformauth.SessionAuthenticator, opts ...HandlerOption) *Handler {
	h := &Handler{
		service:       service,
		sessionMgr:    sessionMgr,
		authenticator: authenticator,
		now:           time.Now,
	}
	for _, opt := range opts {
		opt(h)
	}
	return h
}

func (h *Handler) requireAdmin(ctx context.Context) (platformauth.StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:      h.sessionMgr,
		Authenticator:   h.authenticator,
		Now:             h.now(),
		Authorize:       func(identity platformauth.StaffIdentity) bool { return identity.HasRole(RoleAdministrator) },
		ForbiddenDetail: "Administrator access required.",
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
