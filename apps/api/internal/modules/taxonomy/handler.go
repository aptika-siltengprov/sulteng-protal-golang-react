package taxonomy

import (
	"context"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/jsonfield"
)

type Handler struct {
	service       *Service
	sessionMgr    *scs.SessionManager
	authenticator *platformauth.SessionAuthenticator
	now           func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, authenticator *platformauth.SessionAuthenticator) *Handler {
	return &Handler{
		service:       service,
		sessionMgr:    sessionMgr,
		authenticator: authenticator,
		now:           time.Now,
	}
}

func (h *Handler) authenticate(ctx context.Context) (platformauth.StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:    h.sessionMgr,
		Authenticator: h.authenticator,
		Now:           h.now(),
	})
}

func canManageTaxonomy(identity platformauth.StaffIdentity) bool {
	return identity.HasRole(RoleAdministrator) || identity.HasRole(RoleOperator)
}

func (h *Handler) requireManager(ctx context.Context) (platformauth.StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:      h.sessionMgr,
		Authenticator:   h.authenticator,
		Now:             h.now(),
		Authorize:       canManageTaxonomy,
		ForbiddenDetail: "Administrator or operator access required.",
	})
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
