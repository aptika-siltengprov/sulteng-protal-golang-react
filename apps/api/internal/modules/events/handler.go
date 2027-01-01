package events

import (
	"context"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/jsonfield"
	"gov-portal/api/internal/platform/taxonomyref"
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

func (h *Handler) requireEditor(ctx context.Context) (platformauth.StaffIdentity, *openapi.ProblemDetails, error) {
	return httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:      h.sessionMgr,
		Authenticator:   h.authenticator,
		Now:             h.now(),
		ForbiddenDetail: "Administrator or editor access required.",
		Authorize: func(identity platformauth.StaffIdentity) bool {
			return identity.HasRole(RoleAdministrator) || identity.HasRole(RoleEditor)
		},
	})
}

func toOptionalString(n jsonfield.NullableString) OptionalString {
	return OptionalString{Set: n.Set, Value: n.Pointer()}
}

func toOptionalInt32(n jsonfield.NullableInt) OptionalInt32 {
	return OptionalInt32{Set: n.Set, Value: n.Pointer()}
}

func fromRundownDTOs(items []openapi.EventRundownItem) []RundownItem {
	out := make([]RundownItem, 0, len(items))
	for _, item := range items {
		out = append(out, RundownItem{
			Time:    item.Time,
			Title:   item.Title,
			Speaker: item.Speaker,
			Note:    item.Note,
		})
	}
	return out
}

func toRundownDTOs(items []RundownItem) []openapi.EventRundownItem {
	out := make([]openapi.EventRundownItem, 0, len(items))
	for _, item := range items {
		out = append(out, openapi.EventRundownItem{
			Time:    item.Time,
			Title:   item.Title,
			Speaker: item.Speaker,
			Note:    item.Note,
		})
	}
	return out
}

func fromSpeakerDTOs(items []openapi.EventSpeaker) []Speaker {
	out := make([]Speaker, 0, len(items))
	for _, item := range items {
		out = append(out, Speaker{
			Name:        item.Name,
			Role:        item.Role,
			Institution: item.Institution,
		})
	}
	return out
}

func toSpeakerDTOs(items []Speaker) []openapi.EventSpeaker {
	out := make([]openapi.EventSpeaker, 0, len(items))
	for _, item := range items {
		out = append(out, openapi.EventSpeaker{
			Name:        item.Name,
			Role:        item.Role,
			Institution: item.Institution,
		})
	}
	return out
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
	relatedArticleID, err := httpserver.ParseOptionalUUID(ev.RelatedArticleID, "relatedArticle uuid")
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
		Featured:           ev.Featured,
		FeeLabel:           ev.FeeLabel,
		Regency:            ev.Regency,
		ImageAlt:           ev.ImageAlt,
		Capacity:           ev.Capacity,
		RegisteredCount:    ev.RegisteredCount,
		Rundown:            toRundownDTOs(ev.Rundown),
		Speakers:           toSpeakerDTOs(ev.Speakers),
		Requirements:       ev.Requirements,
		Benefits:           ev.Benefits,
		RelatedArticleId:   relatedArticleID,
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
	if dto.Requirements == nil {
		dto.Requirements = []string{}
	}
	if dto.Benefits == nil {
		dto.Benefits = []string{}
	}
	if ev.RelatedArticle != nil {
		artUUID, parseErr := httpserver.ParseUUID(ev.RelatedArticle.ID, "relatedArticle uuid")
		if parseErr != nil {
			return openapi.Event{}, parseErr
		}
		dto.RelatedArticle = &openapi.EventRelatedArticleRef{
			Id:    artUUID,
			Slug:  ev.RelatedArticle.Slug,
			Title: ev.RelatedArticle.Title,
		}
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

func (h *Handler) ListPublicEventDTOsByIDs(ctx context.Context, ids []string) ([]openapi.Event, error) {
	items, err := h.service.ListPublicByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	return httpserver.MapSlice(items, toEventDTO)
}

func toTaxonomyRefDTO(ref taxonomyref.Ref) (openapi.EventTaxonomyRef, error) {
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
