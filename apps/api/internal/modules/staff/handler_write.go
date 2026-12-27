package staff

import (
	"context"
	"errors"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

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
			httpserver.ValidationProblem("Request body is required.", "/api/v1/staff-members"),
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
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/staff-members"),
			), nil
		}
		if errors.Is(err, ErrEmailTaken) {
			return openapi.CreateStaffMember409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem(err.Error(), "/api/v1/staff-members"),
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
			httpserver.ValidationProblem("Request body is required.", instance),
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
				httpserver.ValidationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateStaffMember404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.UpdateStaffMember409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem(err.Error(), instance),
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

func (h *Handler) runMemberAction(
	ctx context.Context,
	id openapi_types.UUID,
	suffix string,
	action func(ctx context.Context, actorID, id string) (StaffMember, error),
) (openapi.StaffMemberDetail, *openapi.ProblemDetails, error) {
	actor, prob, err := h.requireAdmin(ctx)
	if err != nil || prob != nil {
		return openapi.StaffMemberDetail{}, prob, err
	}

	idStr := id.String()
	instance := "/api/v1/staff-members/" + idStr + suffix
	updated, err := action(ctx, actor.ID, idStr)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			p := notFoundProblem(instance)
			return openapi.StaffMemberDetail{}, &p, nil
		}
		if isConflictError(err) {
			p := httpserver.ConflictProblem(err.Error(), instance)
			return openapi.StaffMemberDetail{}, &p, nil
		}
		return openapi.StaffMemberDetail{}, nil, err
	}

	detail, err := toStaffMemberDetail(updated)
	if err != nil {
		return openapi.StaffMemberDetail{}, nil, err
	}
	return detail, nil, nil
}

func (h *Handler) DisableStaffMember(ctx context.Context, request openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	detail, prob, err := h.runMemberAction(ctx, request.Id, "/disable", h.service.Disable)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.DisableStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.DisableStaffMember404ApplicationProblemPlusJSONResponse(*prob), nil
		case 409:
			return openapi.DisableStaffMember409ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.DisableStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.DisableStaffMember200JSONResponse(detail), nil
}

func (h *Handler) EnableStaffMember(ctx context.Context, request openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	detail, prob, err := h.runMemberAction(ctx, request.Id, "/enable", h.service.Enable)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.EnableStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.EnableStaffMember404ApplicationProblemPlusJSONResponse(*prob), nil
		case 409:
			return openapi.EnableStaffMember409ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.EnableStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.EnableStaffMember200JSONResponse(detail), nil
}

func (h *Handler) DeleteStaffMember(ctx context.Context, request openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	detail, prob, err := h.runMemberAction(ctx, request.Id, "", h.service.SoftDelete)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.DeleteStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.DeleteStaffMember404ApplicationProblemPlusJSONResponse(*prob), nil
		case 409:
			return openapi.DeleteStaffMember409ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.DeleteStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.DeleteStaffMember200JSONResponse(detail), nil
}

func (h *Handler) RestoreStaffMember(ctx context.Context, request openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	detail, prob, err := h.runMemberAction(ctx, request.Id, "/restore", h.service.Restore)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.RestoreStaffMember403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.RestoreStaffMember404ApplicationProblemPlusJSONResponse(*prob), nil
		case 409:
			return openapi.RestoreStaffMember409ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.RestoreStaffMember401ApplicationProblemPlusJSONResponse(*prob), nil
		}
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
			httpserver.ValidationProblem("Request body is required.", instance),
		), nil
	}

	updated, err := h.service.ResetPassword(ctx, actor.ID, id, request.Body.TemporaryPassword)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ResetStaffMemberPassword422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.ResetStaffMemberPassword404ApplicationProblemPlusJSONResponse(
				notFoundProblem(instance),
			), nil
		}
		if isConflictError(err) {
			return openapi.ResetStaffMemberPassword409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem(err.Error(), instance),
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
