package events

import (
	"context"
	"errors"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

func (h *Handler) ListEvents(ctx context.Context, request openapi.ListEventsRequestObject) (openapi.ListEventsResponseObject, error) {
	_, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ListEvents403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ListEvents401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	filter := AdminListFilter{
		Page:     DefaultPage,
		PageSize: DefaultPageSize,
	}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}
	if request.Params.Status != nil {
		filter.Status = string(*request.Params.Status)
	}
	if request.Params.CategoryId != nil {
		s := request.Params.CategoryId.String()
		filter.CategoryID = &s
	}
	if request.Params.AttendanceMode != nil {
		filter.AttendanceMode = string(*request.Params.AttendanceMode)
	}
	if request.Params.Archived != nil {
		filter.Archived = *request.Params.Archived
	}
	if request.Params.Page != nil {
		filter.Page = int(*request.Params.Page)
	}
	if request.Params.PageSize != nil {
		filter.PageSize = int(*request.Params.PageSize)
	}

	res, err := h.service.ListAdmin(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListEvents422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/events"),
			), nil
		}
		return nil, err
	}

	dto, err := toEventListDTO(res)
	if err != nil {
		return nil, err
	}
	return openapi.ListEvents200JSONResponse(dto), nil
}

func (h *Handler) GetEvent(ctx context.Context, request openapi.GetEventRequestObject) (openapi.GetEventResponseObject, error) {
	_, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.GetEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetEvent401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	ev, err := h.service.GetByID(ctx, idStr)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetEvent404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/events/" + idStr),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.GetEvent200JSONResponse(dto), nil
}

func (h *Handler) ListPublicEvents(ctx context.Context, request openapi.ListPublicEventsRequestObject) (openapi.ListPublicEventsResponseObject, error) {
	filter := PublicListFilter{
		Timeframe: TimeframeAll,
		Page:      DefaultPage,
		PageSize:  DefaultPageSize,
	}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}
	if request.Params.CategorySlug != nil {
		filter.CategorySlug = *request.Params.CategorySlug
	}
	if request.Params.TagSlug != nil {
		filter.TagSlug = *request.Params.TagSlug
	}
	if request.Params.AttendanceMode != nil {
		filter.AttendanceMode = string(*request.Params.AttendanceMode)
	}
	if request.Params.Timeframe != nil {
		filter.Timeframe = string(*request.Params.Timeframe)
	}
	if request.Params.Page != nil {
		filter.Page = int(*request.Params.Page)
	}
	if request.Params.PageSize != nil {
		filter.PageSize = int(*request.Params.PageSize)
	}

	res, err := h.service.ListPublic(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListPublicEvents422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/public/events"),
			), nil
		}
		return nil, err
	}

	dto, err := toEventListDTO(res)
	if err != nil {
		return nil, err
	}
	return openapi.ListPublicEvents200JSONResponse(dto), nil
}

func (h *Handler) GetPublicEventBySlug(ctx context.Context, request openapi.GetPublicEventBySlugRequestObject) (openapi.GetPublicEventBySlugResponseObject, error) {
	ev, err := h.service.GetPublicBySlug(ctx, request.Slug)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetPublicEventBySlug404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/public/events/" + request.Slug),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicEventBySlug200JSONResponse(dto), nil
}
