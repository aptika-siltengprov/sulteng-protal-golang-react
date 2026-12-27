package events

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/jsonfield"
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
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions[StaffIdentity]{
		SessionMgr:       h.sessionMgr,
		Now:              h.now(),
		Lookup:           h.service.Authenticate,
		IsUnauthorized:   func(err error) bool { return errors.Is(err, ErrUnauthorized) },
		IsPasswordChange: func(err error) bool { return errors.Is(err, ErrPasswordChangeRequired) },
		ForbiddenDetail:  "Administrator or editor access required.",
		Authorize:        func(identity StaffIdentity) bool { return identity.CanManageEvents() },
	})
}

func toOptionalString(n jsonfield.NullableString) OptionalString {
	return OptionalString{Set: n.Set, Value: n.Pointer()}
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

func toEventListDTO(res ListResult) (openapi.EventListResponse, error) {
	items, err := httpserver.MapSlice(res.Items, toEventDTO)
	if err != nil {
		return openapi.EventListResponse{}, err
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
	id, err := httpserver.ParseUUID(ev.ID, "event uuid")
	if err != nil {
		return openapi.Event{}, err
	}
	categoryID, err := httpserver.ParseOptionalUUID(ev.CategoryID, "category uuid")
	if err != nil {
		return openapi.Event{}, err
	}
	createdBy, err := httpserver.ParseOptionalUUID(ev.CreatedBy, "createdBy uuid")
	if err != nil {
		return openapi.Event{}, err
	}
	updatedBy, err := httpserver.ParseOptionalUUID(ev.UpdatedBy, "updatedBy uuid")
	if err != nil {
		return openapi.Event{}, err
	}
	tags, err := httpserver.MapSlice(ev.Tags, toTaxonomyRefDTO)
	if err != nil {
		return openapi.Event{}, err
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
		CategoryId:         categoryID,
		Tags:               tags,
		Status:             openapi.EventStatus(ev.Status),
		PublishedAt:        ev.PublishedAt,
		CancelledAt:        ev.CancelledAt,
		CancellationReason: ev.CancellationReason,
		ArchivedAt:         ev.ArchivedAt,
		CreatedBy:          createdBy,
		UpdatedBy:          updatedBy,
		CreatedAt:          ev.CreatedAt,
		UpdatedAt:          ev.UpdatedAt,
	}
	if ev.Category != nil {
		ref, parseErr := toTaxonomyRefDTO(*ev.Category)
		if parseErr != nil {
			return openapi.Event{}, parseErr
		}
		dto.Category = &ref
	}
	return dto, nil
}

func toTaxonomyRefDTO(ref TaxonomyRef) (openapi.EventTaxonomyRef, error) {
	uid, err := httpserver.ParseUUID(ref.ID, "taxonomy uuid")
	if err != nil {
		return openapi.EventTaxonomyRef{}, err
	}
	return openapi.EventTaxonomyRef{
		Id:     uid,
		Name:   ref.Name,
		Slug:   ref.Slug,
		Status: openapi.CategoryStatus(ref.Status()),
	}, nil
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Event not found.", instance)
}
