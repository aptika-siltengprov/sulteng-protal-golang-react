package articles

import (
	"context"
	"encoding/json"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/jsonfield"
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

func toArticleListDTO(res ListResult) (openapi.ArticleListResponse, error) {
	items, err := httpserver.MapSlice(res.Items, toArticleDTO)
	if err != nil {
		return openapi.ArticleListResponse{}, err
	}
	return openapi.ArticleListResponse{
		Items:      items,
		Page:       int32(res.Page),
		PageSize:   int32(res.PageSize),
		TotalItems: res.TotalItems,
		TotalPages: int32(res.TotalPages),
	}, nil
}

func blocksFromDTO(in *[]openapi.ArticleBlock) ([]Block, error) {
	if in == nil {
		return nil, nil
	}
	raw, err := json.Marshal(*in)
	if err != nil {
		return nil, ValidationError{Detail: "Invalid blocks payload."}
	}
	return ParseBlocksJSON(raw)
}

func blocksToDTO(in []Block) ([]openapi.ArticleBlock, error) {
	if len(in) == 0 {
		return []openapi.ArticleBlock{}, nil
	}
	raw, err := json.Marshal(in)
	if err != nil {
		return nil, err
	}
	var out []openapi.ArticleBlock
	if err := json.Unmarshal(raw, &out); err != nil {
		return nil, err
	}
	return out, nil
}

func toArticleDTO(art Article) (openapi.Article, error) {
	id, err := httpserver.ParseUUID(art.ID, "article uuid")
	if err != nil {
		return openapi.Article{}, err
	}
	categoryID, err := httpserver.ParseOptionalUUID(art.CategoryID, "category uuid")
	if err != nil {
		return openapi.Article{}, err
	}
	createdBy, err := httpserver.ParseOptionalUUID(art.CreatedBy, "createdBy uuid")
	if err != nil {
		return openapi.Article{}, err
	}
	updatedBy, err := httpserver.ParseOptionalUUID(art.UpdatedBy, "updatedBy uuid")
	if err != nil {
		return openapi.Article{}, err
	}
	tags, err := httpserver.MapSlice(art.Tags, toTaxonomyRefDTO)
	if err != nil {
		return openapi.Article{}, err
	}
	blocks, err := blocksToDTO(art.Blocks)
	if err != nil {
		return openapi.Article{}, err
	}

	dto := openapi.Article{
		Id:             id,
		Title:          art.Title,
		Slug:           art.Slug,
		Excerpt:        art.Excerpt,
		Body:           art.Body,
		CoverImageUrl:  art.CoverImageUrl,
		CoverImageAlt:  art.CoverImageAlt,
		PublishingUnit: art.PublishingUnit,
		Featured:       art.Featured,
		Blocks:         blocks,
		CategoryId:     categoryID,
		Tags:           tags,
		Status:         openapi.ArticleStatus(art.Status),
		PublishedAt:    art.PublishedAt,
		ArchivedAt:     art.ArchivedAt,
		CreatedBy:      createdBy,
		UpdatedBy:      updatedBy,
		CreatedAt:      art.CreatedAt,
		UpdatedAt:      art.UpdatedAt,
	}
	if art.Category != nil {
		ref, parseErr := toTaxonomyRefDTO(*art.Category)
		if parseErr != nil {
			return openapi.Article{}, parseErr
		}
		dto.Category = &ref
	}
	return dto, nil
}

func toTaxonomyRefDTO(ref TaxonomyRef) (openapi.ArticleTaxonomyRef, error) {
	uid, err := httpserver.ParseUUID(ref.ID, "taxonomy uuid")
	if err != nil {
		return openapi.ArticleTaxonomyRef{}, err
	}
	return openapi.ArticleTaxonomyRef{
		Id:     uid,
		Name:   ref.Name,
		Slug:   ref.Slug,
		Status: openapi.CategoryStatus(ref.Status()),
	}, nil
}

func toEventTaxonomyRefDTO(ref TaxonomyRef) (openapi.EventTaxonomyRef, error) {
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

func toEmbeddedEventDTO(ev EmbeddedEvent) (openapi.Event, error) {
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
	tags, err := httpserver.MapSlice(ev.Tags, toEventTaxonomyRefDTO)
	if err != nil {
		return openapi.Event{}, err
	}

	rundown := make([]openapi.EventRundownItem, 0, len(ev.Rundown))
	for _, item := range ev.Rundown {
		rundown = append(rundown, openapi.EventRundownItem{
			Time:    item.Time,
			Title:   item.Title,
			Speaker: item.Speaker,
			Note:    item.Note,
		})
	}
	speakers := make([]openapi.EventSpeaker, 0, len(ev.Speakers))
	for _, item := range ev.Speakers {
		speakers = append(speakers, openapi.EventSpeaker{
			Name:        item.Name,
			Role:        item.Role,
			Institution: item.Institution,
		})
	}
	requirements := ev.Requirements
	if requirements == nil {
		requirements = []string{}
	}
	benefits := ev.Benefits
	if benefits == nil {
		benefits = []string{}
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
		Rundown:            rundown,
		Speakers:           speakers,
		Requirements:       requirements,
		Benefits:           benefits,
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
		ref, parseErr := toEventTaxonomyRefDTO(*ev.Category)
		if parseErr != nil {
			return openapi.Event{}, parseErr
		}
		dto.Category = &ref
	}
	return dto, nil
}
