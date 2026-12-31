package articles

import (
	"context"
	"encoding/json"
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
		Authorize:        func(identity StaffIdentity) bool { return identity.CanManageArticles() },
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
