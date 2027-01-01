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
	"gov-portal/api/internal/platform/taxonomyref"
)

type PublicEventDTOsFunc func(ctx context.Context, ids []string) ([]openapi.Event, error)

type HandlerOption func(*Handler)

func WithPublicEventDTOs(fn PublicEventDTOsFunc) HandlerOption {
	return func(h *Handler) {
		h.listPublicEventDTOs = fn
	}
}

type Handler struct {
	service             *Service
	sessionMgr          *scs.SessionManager
	authenticator       *platformauth.SessionAuthenticator
	listPublicEventDTOs PublicEventDTOsFunc
	now                 func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, authenticator *platformauth.SessionAuthenticator, opts ...HandlerOption) *Handler {
	h := &Handler{
		service:       service,
		sessionMgr:    sessionMgr,
		authenticator: authenticator,
		now:           time.Now,
	}
	for _, opt := range opts {
		if opt != nil {
			opt(h)
		}
	}
	return h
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

func toTaxonomyRefDTO(ref taxonomyref.Ref) (openapi.ArticleTaxonomyRef, error) {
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
