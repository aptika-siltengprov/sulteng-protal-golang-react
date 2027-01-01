package navigation

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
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

func (h *Handler) GetPublicNavigation(ctx context.Context, _ openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error) {
	item, err := h.service.GetPublic(ctx)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicNavigation200JSONResponse{
		Body: toPublicNavigationDTO(item),
		Headers: openapi.GetPublicNavigation200ResponseHeaders{
			CacheControl: "no-cache",
		},
	}, nil
}

func (h *Handler) requireAdminAuth(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:    h.sessionMgr,
		Authenticator: h.authenticator,
		Now:           h.now(),
	})
}

func (h *Handler) GetAdminNavigation(ctx context.Context, _ openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error) {
	identity, prob, err := h.requireAdminAuth(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 401 {
			return openapi.GetAdminNavigation401ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse(*prob), nil
	}

	item, err := h.service.GetAdmin(ctx, identity)
	if err != nil {
		if errors.Is(err, ErrForbidden) {
			return openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse(
				httpserver.ForbiddenProblem("Administrator access required."),
			), nil
		}
		return nil, err
	}

	dto, err := toAdminNavigationDTO(item)
	if err != nil {
		return nil, err
	}
	return openapi.GetAdminNavigation200JSONResponse(dto), nil
}

func (h *Handler) UpdateAdminNavigation(ctx context.Context, request openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error) {
	identity, prob, err := h.requireAdminAuth(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 401 {
			return openapi.UpdateAdminNavigation401ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateAdminNavigation403ApplicationProblemPlusJSONResponse(*prob), nil
	}
	if request.Body == nil {
		return openapi.UpdateAdminNavigation422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", "/api/v1/admin/navigation"),
		), nil
	}

	input := fromUpdateRequest(*request.Body)
	updated, err := h.service.Update(ctx, identity, input)
	if err != nil {
		var valErr *ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateAdminNavigation422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Message, "/api/v1/admin/navigation"),
			), nil
		}
		if errors.Is(err, ErrForbidden) {
			return openapi.UpdateAdminNavigation403ApplicationProblemPlusJSONResponse(
				httpserver.ForbiddenProblem("Administrator access required."),
			), nil
		}
		if errors.Is(err, ErrConflict) {
			return openapi.UpdateAdminNavigation409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem("Portal navigation was modified by another administrator. Reload and retry.", "/api/v1/admin/navigation"),
			), nil
		}
		return nil, err
	}

	dto, err := toAdminNavigationDTO(updated)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateAdminNavigation200JSONResponse(dto), nil
}
