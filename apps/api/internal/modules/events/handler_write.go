package events

import (
	"context"
	"errors"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

func (h *Handler) CreateEvent(ctx context.Context, request openapi.CreateEventRequestObject) (openapi.CreateEventResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.CreateEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.CreateEvent401ApplicationProblemPlusJSONResponse(*prob), nil
	}
	if request.Body == nil {
		return openapi.CreateEvent422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", "/api/v1/events"),
		), nil
	}

	body := request.Body
	input := CreateInput{
		Title:              body.Title,
		Slug:               body.Slug,
		Summary:            body.Summary,
		Description:        body.Description,
		StartsAt:           body.StartsAt,
		EndsAt:             body.EndsAt,
		Timezone:           body.Timezone,
		VenueName:          body.VenueName,
		VenueAddress:       body.VenueAddress,
		OnlineUrl:          body.OnlineUrl,
		Organizer:          body.Organizer,
		CoverImageUrl:      body.CoverImageUrl,
		ContactInfo:        body.ContactInfo,
		RegistrationUrl:    body.RegistrationUrl,
		FeeLabel:           body.FeeLabel,
		Regency:            body.Regency,
		ImageAlt:           body.ImageAlt,
		Capacity:           body.Capacity,
		RegisteredCount:    body.RegisteredCount,
		CancellationReason: body.CancellationReason,
		ActorID:            identity.ID,
	}
	if body.Featured != nil {
		input.Featured = *body.Featured
	}
	if body.Rundown != nil {
		input.Rundown = fromRundownDTOs(*body.Rundown)
	}
	if body.Speakers != nil {
		input.Speakers = fromSpeakerDTOs(*body.Speakers)
	}
	if body.Requirements != nil {
		input.Requirements = *body.Requirements
	}
	if body.Benefits != nil {
		input.Benefits = *body.Benefits
	}
	if body.RelatedArticleId != nil {
		s := body.RelatedArticleId.String()
		input.RelatedArticleID = &s
	}
	if body.IsAllDay != nil {
		input.IsAllDay = *body.IsAllDay
	}
	if body.AttendanceMode != nil {
		m := string(*body.AttendanceMode)
		input.AttendanceMode = &m
	}
	if body.CategoryId != nil {
		s := body.CategoryId.String()
		input.CategoryID = &s
	}
	if body.TagIds != nil {
		input.TagIDs = httpserver.UUIDsToStrings(*body.TagIds)
	}
	if body.Status != nil {
		s := string(*body.Status)
		input.Status = &s
	}

	ev, err := h.service.Create(ctx, input)
	if err != nil {
		if errors.Is(err, ErrSlugTaken) {
			return openapi.CreateEvent409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem(err.Error(), "/api/v1/events"),
			), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateEvent422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/events"),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.CreateEvent201JSONResponse(dto), nil
}

func (h *Handler) UpdateEvent(ctx context.Context, request openapi.UpdateEventRequestObject) (openapi.UpdateEventResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.UpdateEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateEvent401ApplicationProblemPlusJSONResponse(*prob), nil
	}
	idStr := request.Id.String()
	instance := "/api/v1/events/" + idStr
	if request.Body == nil {
		return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", instance),
		), nil
	}

	body := request.Body
	input := UpdateInput{
		ID:                 idStr,
		Title:              toOptionalString(body.Title),
		Slug:               toOptionalString(body.Slug),
		Summary:            toOptionalString(body.Summary),
		Description:        toOptionalString(body.Description),
		IsAllDay:           body.IsAllDay,
		Timezone:           toOptionalString(body.Timezone),
		VenueName:          toOptionalString(body.VenueName),
		VenueAddress:       toOptionalString(body.VenueAddress),
		OnlineUrl:          toOptionalString(body.OnlineUrl),
		Organizer:          toOptionalString(body.Organizer),
		CoverImageUrl:      toOptionalString(body.CoverImageUrl),
		ContactInfo:        toOptionalString(body.ContactInfo),
		RegistrationUrl:    toOptionalString(body.RegistrationUrl),
		Featured:           body.Featured,
		FeeLabel:           toOptionalString(body.FeeLabel),
		Regency:            toOptionalString(body.Regency),
		ImageAlt:           toOptionalString(body.ImageAlt),
		Capacity:           toOptionalInt32(body.Capacity),
		RegisteredCount:    body.RegisteredCount,
		RelatedArticleID:   toOptionalString(body.RelatedArticleId),
		CategoryID:         toOptionalString(body.CategoryId),
		CancellationReason: toOptionalString(body.CancellationReason),
		ActorID:            identity.ID,
	}
	if body.Rundown != nil {
		input.RundownSet = true
		input.Rundown = fromRundownDTOs(*body.Rundown)
	}
	if body.Speakers != nil {
		input.SpeakersSet = true
		input.Speakers = fromSpeakerDTOs(*body.Speakers)
	}
	if body.Requirements != nil {
		input.RequirementsSet = true
		input.Requirements = *body.Requirements
	}
	if body.Benefits != nil {
		input.BenefitsSet = true
		input.Benefits = *body.Benefits
	}

	if body.StartsAt.Set {
		parsed, parseErr := parseOptionalTime(body.StartsAt)
		if parseErr != nil {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem("startsAt must be a valid RFC 3339 timestamp.", instance),
			), nil
		}
		input.StartsAt = parsed
	}
	if body.EndsAt.Set {
		parsed, parseErr := parseOptionalTime(body.EndsAt)
		if parseErr != nil {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem("endsAt must be a valid RFC 3339 timestamp.", instance),
			), nil
		}
		input.EndsAt = parsed
	}
	if body.AttendanceMode != nil {
		m := string(*body.AttendanceMode)
		input.AttendanceMode = &m
	}
	if body.Status != nil {
		s := string(*body.Status)
		input.Status = &s
	}
	if body.TagIds != nil {
		input.TagIDsSet = true
		input.TagIDs = httpserver.UUIDsToStrings(*body.TagIds)
	}

	ev, err := h.service.Update(ctx, input)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateEvent404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.UpdateEvent409ApplicationProblemPlusJSONResponse(httpserver.ConflictProblem(err.Error(), instance)), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(httpserver.ValidationProblem(valErr.Detail, instance)), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateEvent200JSONResponse(dto), nil
}

func (h *Handler) runEventAction(
	ctx context.Context,
	id openapi_types.UUID,
	suffix string,
	action func(ctx context.Context, id, actorID string) (Event, error),
) (openapi.Event, *openapi.ProblemDetails, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil || prob != nil {
		return openapi.Event{}, prob, err
	}

	idStr := id.String()
	ev, err := action(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			p := notFoundProblem("/api/v1/events/" + idStr + suffix)
			return openapi.Event{}, &p, nil
		}
		return openapi.Event{}, nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return openapi.Event{}, nil, err
	}
	return dto, nil, nil
}

func (h *Handler) ArchiveEvent(ctx context.Context, request openapi.ArchiveEventRequestObject) (openapi.ArchiveEventResponseObject, error) {
	dto, prob, err := h.runEventAction(ctx, request.Id, "/archive", h.service.Archive)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.ArchiveEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.ArchiveEvent404ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.ArchiveEvent401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.ArchiveEvent200JSONResponse(dto), nil
}

func (h *Handler) RestoreEvent(ctx context.Context, request openapi.RestoreEventRequestObject) (openapi.RestoreEventResponseObject, error) {
	dto, prob, err := h.runEventAction(ctx, request.Id, "/restore", h.service.Restore)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.RestoreEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.RestoreEvent404ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.RestoreEvent401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.RestoreEvent200JSONResponse(dto), nil
}

func (h *Handler) AdjustEventRegisteredCount(ctx context.Context, request openapi.AdjustEventRegisteredCountRequestObject) (openapi.AdjustEventRegisteredCountResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.AdjustEventRegisteredCount403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.AdjustEventRegisteredCount401ApplicationProblemPlusJSONResponse(*prob), nil
	}
	idStr := request.Id.String()
	instance := "/api/v1/events/" + idStr + "/registered-count"
	if request.Body == nil {
		return openapi.AdjustEventRegisteredCount422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", instance),
		), nil
	}

	ev, err := h.service.AdjustRegisteredCount(ctx, idStr, request.Body.Delta, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.AdjustEventRegisteredCount404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.AdjustEventRegisteredCount422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, instance),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.AdjustEventRegisteredCount200JSONResponse(dto), nil
}
