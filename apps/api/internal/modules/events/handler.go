package events

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/google/uuid"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/jsonfield"
	platformsession "gov-portal/api/internal/platform/session"
)

type Handler struct {
	service    *Service
	sessionMgr *scs.SessionManager
	now        func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager) *Handler {
	return &Handler{
		service:    service,
		sessionMgr: sessionMgr,
		now:        time.Now,
	}
}

func (h *Handler) requireEditor(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	rawID := h.sessionMgr.GetString(ctx, platformsession.StaffMemberIDKey)
	if rawID == "" {
		p := unauthorizedProblem()
		return StaffIdentity{}, &p, nil
	}
	if h.sessionMgr.Exists(ctx, platformsession.ExpiresAtKey) {
		expiresAt := h.sessionMgr.GetInt64(ctx, platformsession.ExpiresAtKey)
		if h.now().UTC().Unix() > expiresAt {
			if err := h.sessionMgr.Destroy(ctx); err != nil {
				return StaffIdentity{}, nil, fmt.Errorf("destroy session: %w", err)
			}
			p := unauthorizedProblem()
			return StaffIdentity{}, &p, nil
		}
	}
	sessionVersion := h.sessionMgr.GetInt(ctx, platformsession.VersionKey)
	identity, err := h.service.Authenticate(ctx, rawID, sessionVersion)
	if err != nil {
		if errors.Is(err, ErrUnauthorized) {
			if destroyErr := h.sessionMgr.Destroy(ctx); destroyErr != nil {
				return StaffIdentity{}, nil, fmt.Errorf("destroy session: %w", destroyErr)
			}
			p := unauthorizedProblem()
			return StaffIdentity{}, &p, nil
		}
		if errors.Is(err, ErrPasswordChangeRequired) {
			p := passwordChangeRequiredProblem()
			return StaffIdentity{}, &p, nil
		}
		return StaffIdentity{}, nil, err
	}
	if !identity.CanManageEvents() {
		p := forbiddenProblem("Administrator or editor access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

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
				validationProblem(valErr.Detail, "/api/v1/events"),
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
			validationProblem("Request body is required.", "/api/v1/events"),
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
		CancellationReason: body.CancellationReason,
		ActorID:            identity.ID,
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
		input.TagIDs = uuidsToStrings(*body.TagIds)
	}
	if body.Status != nil {
		s := string(*body.Status)
		input.Status = &s
	}

	ev, err := h.service.Create(ctx, input)
	if err != nil {
		if errors.Is(err, ErrSlugTaken) {
			return openapi.CreateEvent409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), "/api/v1/events"),
			), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateEvent422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/events"),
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
			validationProblem("Request body is required.", instance),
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
		CategoryID:         toOptionalString(body.CategoryId),
		CancellationReason: toOptionalString(body.CancellationReason),
		ActorID:            identity.ID,
	}

	if body.StartsAt.Set {
		parsed, parseErr := parseOptionalTime(body.StartsAt)
		if parseErr != nil {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(
				validationProblem("startsAt must be a valid RFC 3339 timestamp.", instance),
			), nil
		}
		input.StartsAt = parsed
	}
	if body.EndsAt.Set {
		parsed, parseErr := parseOptionalTime(body.EndsAt)
		if parseErr != nil {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(
				validationProblem("endsAt must be a valid RFC 3339 timestamp.", instance),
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
		input.TagIDs = uuidsToStrings(*body.TagIds)
	}

	ev, err := h.service.Update(ctx, input)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateEvent404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.UpdateEvent409ApplicationProblemPlusJSONResponse(conflictProblem(err.Error(), instance)), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateEvent422ApplicationProblemPlusJSONResponse(validationProblem(valErr.Detail, instance)), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateEvent200JSONResponse(dto), nil
}

func (h *Handler) ArchiveEvent(ctx context.Context, request openapi.ArchiveEventRequestObject) (openapi.ArchiveEventResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ArchiveEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ArchiveEvent401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	ev, err := h.service.Archive(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.ArchiveEvent404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/events/" + idStr + "/archive"),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.ArchiveEvent200JSONResponse(dto), nil
}

func (h *Handler) RestoreEvent(ctx context.Context, request openapi.RestoreEventRequestObject) (openapi.RestoreEventResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.RestoreEvent403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.RestoreEvent401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	ev, err := h.service.Restore(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.RestoreEvent404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/events/" + idStr + "/restore"),
			), nil
		}
		return nil, err
	}

	dto, err := toEventDTO(ev)
	if err != nil {
		return nil, err
	}
	return openapi.RestoreEvent200JSONResponse(dto), nil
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
				validationProblem(valErr.Detail, "/api/v1/public/events"),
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

func toOptionalString(n jsonfield.NullableString) OptionalString {
	if !n.Set {
		return OptionalString{}
	}
	if n.Null {
		return OptionalString{Set: true, Value: nil}
	}
	v := n.Value
	return OptionalString{Set: true, Value: &v}
}

func parseOptionalTime(n jsonfield.NullableString) (OptionalTime, error) {
	if !n.Set {
		return OptionalTime{}, nil
	}
	if n.Null {
		return OptionalTime{Set: true, Value: nil}, nil
	}
	t, err := time.Parse(time.RFC3339, n.Value)
	if err != nil {
		return OptionalTime{}, err
	}
	utc := t.UTC()
	return OptionalTime{Set: true, Value: &utc}, nil
}

func uuidsToStrings(ids []openapi_types.UUID) []string {
	out := make([]string, 0, len(ids))
	for _, id := range ids {
		out = append(out, id.String())
	}
	return out
}

func toEventListDTO(res ListResult) (openapi.EventListResponse, error) {
	items := make([]openapi.Event, 0, len(res.Items))
	for _, ev := range res.Items {
		dto, err := toEventDTO(ev)
		if err != nil {
			return openapi.EventListResponse{}, err
		}
		items = append(items, dto)
	}
	return openapi.EventListResponse{
		Items:      items,
		Page:       int32(res.Page),
		PageSize:   int32(res.PageSize),
		TotalItems: res.TotalItems,
		TotalPages: int32(res.TotalPages),
	}, nil
}

func toEventDTO(ev Event) (openapi.Event, error) {
	id, err := uuid.Parse(ev.ID)
	if err != nil {
		return openapi.Event{}, fmt.Errorf("parse event uuid: %w", err)
	}
	dto := openapi.Event{
		Id:                 id,
		Title:              ev.Title,
		Slug:               ev.Slug,
		Summary:            ev.Summary,
		Description:        ev.Description,
		StartsAt:           ev.StartsAt,
		EndsAt:             ev.EndsAt,
		IsAllDay:           ev.IsAllDay,
		Timezone:           ev.Timezone,
		AttendanceMode:     openapi.EventAttendanceMode(ev.AttendanceMode),
		VenueName:          ev.VenueName,
		VenueAddress:       ev.VenueAddress,
		OnlineUrl:          ev.OnlineUrl,
		Organizer:          ev.Organizer,
		CoverImageUrl:      ev.CoverImageUrl,
		ContactInfo:        ev.ContactInfo,
		RegistrationUrl:    ev.RegistrationUrl,
		Tags:               make([]openapi.EventTaxonomyRef, 0, len(ev.Tags)),
		Status:             openapi.EventStatus(ev.Status),
		PublishedAt:        ev.PublishedAt,
		CancelledAt:        ev.CancelledAt,
		CancellationReason: ev.CancellationReason,
		ArchivedAt:         ev.ArchivedAt,
		CreatedAt:          ev.CreatedAt,
		UpdatedAt:          ev.UpdatedAt,
	}
	if ev.CategoryID != nil {
		catID, parseErr := uuid.Parse(*ev.CategoryID)
		if parseErr != nil {
			return openapi.Event{}, fmt.Errorf("parse category uuid: %w", parseErr)
		}
		dto.CategoryId = &catID
	}
	if ev.Category != nil {
		ref, parseErr := toTaxonomyRefDTO(*ev.Category)
		if parseErr != nil {
			return openapi.Event{}, parseErr
		}
		dto.Category = &ref
	}
	for _, tag := range ev.Tags {
		ref, parseErr := toTaxonomyRefDTO(tag)
		if parseErr != nil {
			return openapi.Event{}, parseErr
		}
		dto.Tags = append(dto.Tags, ref)
	}
	if ev.CreatedBy != nil {
		uid, parseErr := uuid.Parse(*ev.CreatedBy)
		if parseErr == nil {
			dto.CreatedBy = &uid
		}
	}
	if ev.UpdatedBy != nil {
		uid, parseErr := uuid.Parse(*ev.UpdatedBy)
		if parseErr == nil {
			dto.UpdatedBy = &uid
		}
	}
	return dto, nil
}

func toTaxonomyRefDTO(ref TaxonomyRef) (openapi.EventTaxonomyRef, error) {
	uid, err := uuid.Parse(ref.ID)
	if err != nil {
		return openapi.EventTaxonomyRef{}, fmt.Errorf("parse taxonomy uuid: %w", err)
	}
	return openapi.EventTaxonomyRef{
		Id:     uid,
		Name:   ref.Name,
		Slug:   ref.Slug,
		Status: openapi.CategoryStatus(ref.Status()),
	}, nil
}

func unauthorizedProblem() openapi.ProblemDetails {
	detail := "Authentication required."
	return openapi.ProblemDetails{
		Type:   "https://gov-portal.local/problems/unauthorized",
		Title:  "Unauthorized",
		Status: 401,
		Detail: &detail,
	}
}

func forbiddenProblem(detail string) openapi.ProblemDetails {
	return openapi.ProblemDetails{
		Type:   "https://gov-portal.local/problems/forbidden",
		Title:  "Forbidden",
		Status: 403,
		Detail: &detail,
	}
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	detail := "Password change is required before accessing this resource."
	return openapi.ProblemDetails{
		Type:   "https://gov-portal.local/problems/password-change-required",
		Title:  "Forbidden",
		Status: 403,
		Detail: &detail,
	}
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	detail := "Event not found."
	return openapi.ProblemDetails{
		Type:     "https://gov-portal.local/problems/not-found",
		Title:    "Not Found",
		Status:   404,
		Detail:   &detail,
		Instance: &instance,
	}
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return openapi.ProblemDetails{
		Type:     "https://gov-portal.local/problems/conflict",
		Title:    "Conflict",
		Status:   409,
		Detail:   &detail,
		Instance: &instance,
	}
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return openapi.ProblemDetails{
		Type:     "https://gov-portal.local/problems/validation-error",
		Title:    "Unprocessable Entity",
		Status:   422,
		Detail:   &detail,
		Instance: &instance,
	}
}
