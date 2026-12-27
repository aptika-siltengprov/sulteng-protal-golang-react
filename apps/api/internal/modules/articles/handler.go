package articles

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
			p := httpserver.UnauthorizedProblem()
			return StaffIdentity{}, &p, nil
		}
		if errors.Is(err, ErrPasswordChangeRequired) {
			p := httpserver.PasswordChangeRequiredProblem()
			return StaffIdentity{}, &p, nil
		}
		return StaffIdentity{}, nil, err
	}
	if !ok {
		p := httpserver.UnauthorizedProblem()
		return StaffIdentity{}, &p, nil
	}
	if !identity.CanManageArticles() {
		p := httpserver.ForbiddenProblem("Administrator or editor access required.")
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

func uuidsToStrings(ids []openapi_types.UUID) []string {
	out := make([]string, 0, len(ids))
	for _, id := range ids {
		out = append(out, id.String())
	}
	return out
}

func toArticleListDTO(res ListResult) (openapi.ArticleListResponse, error) {
	items := make([]openapi.Article, 0, len(res.Items))
	for _, art := range res.Items {
		dto, err := toArticleDTO(art)
		if err != nil {
			return openapi.ArticleListResponse{}, err
		}
		items = append(items, dto)
	}
	return openapi.ArticleListResponse{
		Items:      items,
		Page:       int32(res.Page),
		PageSize:   int32(res.PageSize),
		TotalItems: res.TotalItems,
		TotalPages: int32(res.TotalPages),
	}, nil
}

func toArticleDTO(art Article) (openapi.Article, error) {
	id, err := uuid.Parse(art.ID)
	if err != nil {
		return openapi.Article{}, fmt.Errorf("parse article uuid: %w", err)
	}
	dto := openapi.Article{
		Id:            id,
		Title:         art.Title,
		Slug:          art.Slug,
		Excerpt:       art.Excerpt,
		Body:          art.Body,
		CoverImageUrl: art.CoverImageUrl,
		Tags:          make([]openapi.ArticleTaxonomyRef, 0, len(art.Tags)),
		Status:        openapi.ArticleStatus(art.Status),
		PublishedAt:   art.PublishedAt,
		ArchivedAt:    art.ArchivedAt,
		CreatedAt:     art.CreatedAt,
		UpdatedAt:     art.UpdatedAt,
	}
	if art.CategoryID != nil {
		catID, parseErr := uuid.Parse(*art.CategoryID)
		if parseErr != nil {
			return openapi.Article{}, fmt.Errorf("parse category uuid: %w", parseErr)
		}
		dto.CategoryId = &catID
	}
	if art.Category != nil {
		ref, parseErr := toTaxonomyRefDTO(*art.Category)
		if parseErr != nil {
			return openapi.Article{}, parseErr
		}
		dto.Category = &ref
	}
	for _, tag := range art.Tags {
		ref, parseErr := toTaxonomyRefDTO(tag)
		if parseErr != nil {
			return openapi.Article{}, parseErr
		}
		dto.Tags = append(dto.Tags, ref)
	}
	if art.CreatedBy != nil {
		uid, parseErr := uuid.Parse(*art.CreatedBy)
		if parseErr != nil {
			return openapi.Article{}, fmt.Errorf("parse createdBy uuid: %w", parseErr)
		}
		dto.CreatedBy = &uid
	}
	if art.UpdatedBy != nil {
		uid, parseErr := uuid.Parse(*art.UpdatedBy)
		if parseErr != nil {
			return openapi.Article{}, fmt.Errorf("parse updatedBy uuid: %w", parseErr)
		}
		dto.UpdatedBy = &uid
	}
	return dto, nil
}

func toTaxonomyRefDTO(ref TaxonomyRef) (openapi.ArticleTaxonomyRef, error) {
	uid, err := uuid.Parse(ref.ID)
	if err != nil {
		return openapi.ArticleTaxonomyRef{}, fmt.Errorf("parse taxonomy uuid: %w", err)
	}
	return openapi.ArticleTaxonomyRef{
		Id:     uid,
		Name:   ref.Name,
		Slug:   ref.Slug,
		Status: openapi.CategoryStatus(ref.Status()),
	}, nil
}
