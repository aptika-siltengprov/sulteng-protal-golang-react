package staff

import (
	"context"
	"errors"

	"gov-portal/api/internal/gen/openapi"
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
