package staff

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"museum-portal/api/internal/gen/openapi"
	platformsession "museum-portal/api/internal/platform/session"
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
	rawID := h.sessionMgr.GetString(ctx, platformsession.StaffMemberIDKey)
	if rawID == "" {
		p := unauthorizedProblem()
		return StaffMember{}, &p, nil
	}

	if h.sessionMgr.Exists(ctx, platformsession.ExpiresAtKey) {
		expiresAt := h.sessionMgr.GetInt64(ctx, platformsession.ExpiresAtKey)
		if h.now().UTC().Unix() > expiresAt {
			if err := h.sessionMgr.Destroy(ctx); err != nil {
				return StaffMember{}, nil, fmt.Errorf("destroy session: %w", err)
			}
			p := unauthorizedProblem()
			return StaffMember{}, &p, nil
		}
	}

	sessionVersion := h.sessionMgr.GetInt(ctx, platformsession.VersionKey)
	actor, err := h.service.AuthenticateAdmin(ctx, rawID, sessionVersion)
	if err != nil {
		if errors.Is(err, ErrUnauthorized) {
			if destroyErr := h.sessionMgr.Destroy(ctx); destroyErr != nil {
				return StaffMember{}, nil, fmt.Errorf("destroy session: %w", destroyErr)
			}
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

	return actor, nil, nil
}

func (h *Handler) ListStaffMembers(ctx context.Context, request openapi.ListStaffMembersRequestObject) (openapi.ListStaffMembersResponseObject, error) {
	if _, prob, err := h.requireAdmin(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.ListStaffMembers403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ListStaffMembers401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	filter := ListFilter{}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}
	if request.Params.Role != nil {
		filter.Role = string(*request.Params.Role)
	}
	if request.Params.Status != nil {
		filter.Status = string(*request.Params.Status)
	}
	if request.Params.Page != nil {
		filter.Page = *request.Params.Page
	}
	if request.Params.PageSize != nil {
		filter.PageSize = *request.Params.PageSize
	}

	result, err := h.service.List(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListStaffMembers422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/staff-members"),
			), nil
		}
		return nil, err
	}

	items := make([]openapi.StaffMemberDetail, 0, len(result.Items))
	for _, m := range result.Items {
		detail, err := toStaffMemberDetail(m)
		if err != nil {
			return nil, err
		}
		items = append(items, detail)
	}

	return openapi.ListStaffMembers200JSONResponse{
		Items:      items,
		Page:       int32(result.Page),
		PageSize:   int32(result.PageSize),
		TotalItems: result.TotalItems,
		TotalPages: int32(result.TotalPages),
	}, nil
}

func (h *Handler) CreateStaffMember(ctx context.Context, request openapi.CreateStaffMemberRequestObject) (openapi.CreateStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.CreateStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.CreateStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	if request.Body == nil {
		return openapi.CreateStaffMember422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", "/api/v1/staff-members"),
		), nil
	}

	roles := make([]string, 0, len(request.Body.Roles))
	for _, r := range request.Body.Roles {
		roles = append(roles, string(r))
	}

	created, err := h.service.Create(ctx, CreateInput{
		ActorID:           actor.ID,
		DisplayName:       request.Body.DisplayName,
		Email:             string(request.Body.Email),
		Roles:             roles,
		TemporaryPassword: request.Body.TemporaryPassword,
	})
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateStaffMember422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/staff-members"),
			), nil
		}
		if errors.Is(err, ErrEmailTaken) {
			return openapi.CreateStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), "/api/v1/staff-members"),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(created)
	if err != nil {
		return nil, err
	}
	return openapi.CreateStaffMember201JSONResponse(detail), nil
}

func (h *Handler) GetStaffMember(ctx context.Context, request openapi.GetStaffMemberRequestObject) (openapi.GetStaffMemberResponseObject, error) {
	if _, prob, err := h.requireAdmin(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.GetStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	member, err := h.service.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/staff-members/" + id),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(member)
	if err != nil {
		return nil, err
	}
	return openapi.GetStaffMember200JSONResponse(detail), nil
}

func (h *Handler) UpdateStaffMember(ctx context.Context, request openapi.UpdateStaffMemberRequestObject) (openapi.UpdateStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.UpdateStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id
	if request.Body == nil {
		return openapi.UpdateStaffMember422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}

	input := UpdateInput{
		ActorID:     actor.ID,
		ID:          id,
		DisplayName: request.Body.DisplayName,
	}
	if request.Body.Email != nil {
		email := string(*request.Body.Email)
		input.Email = &email
	}
	if request.Body.Roles != nil {
		roles := make([]string, 0, len(*request.Body.Roles))
		for _, r := range *request.Body.Roles {
			roles = append(roles, string(r))
		}
		input.Roles = roles
	}

	updated, err := h.service.Update(ctx, input)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateStaffMember422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.UpdateStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateStaffMember200JSONResponse(detail), nil
}

func (h *Handler) DisableStaffMember(ctx context.Context, request openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.DisableStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.DisableStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id + "/disable"
	updated, err := h.service.Disable(ctx, actor.ID, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.DisableStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.DisableStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.DisableStaffMember200JSONResponse(detail), nil
}

func (h *Handler) EnableStaffMember(ctx context.Context, request openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.EnableStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.EnableStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id + "/enable"
	updated, err := h.service.Enable(ctx, actor.ID, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.EnableStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.EnableStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.EnableStaffMember200JSONResponse(detail), nil
}

func (h *Handler) DeleteStaffMember(ctx context.Context, request openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.DeleteStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.DeleteStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id
	updated, err := h.service.SoftDelete(ctx, actor.ID, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.DeleteStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.DeleteStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.DeleteStaffMember200JSONResponse(detail), nil
}

func (h *Handler) RestoreStaffMember(ctx context.Context, request openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.RestoreStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.RestoreStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id + "/restore"
	updated, err := h.service.Restore(ctx, actor.ID, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.RestoreStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.RestoreStaffMember409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.RestoreStaffMember200JSONResponse(detail), nil
}

func (h *Handler) ResetStaffMemberPassword(ctx context.Context, request openapi.ResetStaffMemberPasswordRequestObject) (openapi.ResetStaffMemberPasswordResponseObject, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ResetStaffMemberPassword403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ResetStaffMemberPassword401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/staff-members/" + id + "/reset-password"
	if request.Body == nil {
		return openapi.ResetStaffMemberPassword422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}

	updated, err := h.service.ResetPassword(ctx, actor.ID, id, request.Body.TemporaryPassword)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ResetStaffMemberPassword422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.ResetStaffMemberPassword404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.ResetStaffMemberPassword409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return nil, err
	}
	return openapi.ResetStaffMemberPassword200JSONResponse(detail), nil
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
	return newProblem(401, "https://museum-portal.local/problems/unauthorized", "Unauthorized", "Authentication required.", "")
}

func forbiddenProblem() openapi.ProblemDetails {
	return newProblem(403, "https://museum-portal.local/problems/forbidden", "Forbidden", "Administrator access required.", "")
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	return newProblem(403, "https://museum-portal.local/problems/password-change-required", "Password Change Required", "Password change required before accessing this resource.", "")
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return newProblem(422, "https://museum-portal.local/problems/validation-error", "Unprocessable Entity", detail, instance)
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return newProblem(404, "https://museum-portal.local/problems/not-found", "Not Found", "Staff Member not found.", instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return newProblem(409, "https://museum-portal.local/problems/conflict", "Conflict", detail, instance)
}

func newProblem(status int32, problemType, title, detail, instance string) openapi.ProblemDetails {
	var inst *string
	if instance != "" {
		inst = &instance
	}
	return openapi.ProblemDetails{
		Type:     problemType,
		Title:    title,
		Status:   status,
		Detail:   &detail,
		Instance: inst,
	}
}
