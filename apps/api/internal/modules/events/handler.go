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
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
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
	identity, ok, err := platformsession.Authenticate(ctx, h.sessionMgr, h.now(), func(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
		id, authErr := h.service.Authenticate(ctx, staffID, sessionVersion)
		if errors.Is(authErr, ErrUnauthorized) {
			return StaffIdentity{}, platformauth.ErrUnauthorized
		}
		return id, authErr
	})
	if err != nil {
		if errors.Is(err, platformauth.ErrUnauthorized) {
			p := unauthorizedProblem()
			return StaffIdentity{}, &p, nil
		}
		if errors.Is(err, ErrPasswordChangeRequired) {
			p := passwordChangeRequiredProblem()
			return StaffIdentity{}, &p, nil
		}
		return StaffIdentity{}, nil, err
	}
	if !ok {
		p := unauthorizedProblem()
		return StaffIdentity{}, &p, nil
	}
	if !identity.CanManageEvents() {
		p := forbiddenProblem("Administrator or editor access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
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
	return httpserver.UnauthorizedProblem()
}

func forbiddenProblem(detail string) openapi.ProblemDetails {
	return httpserver.ForbiddenProblem(detail)
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	return httpserver.PasswordChangeRequiredProblem()
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Event not found.", instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ConflictProblem(detail, instance)
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ValidationProblem(detail, instance)
}
