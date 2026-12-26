package staff

import (
	"context"
	"errors"

	"gov-portal/api/internal/gen/openapi"
)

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
