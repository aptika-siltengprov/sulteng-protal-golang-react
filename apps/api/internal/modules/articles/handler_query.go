package articles

import (
	"context"
	"errors"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

func (h *Handler) ListArticles(ctx context.Context, request openapi.ListArticlesRequestObject) (openapi.ListArticlesResponseObject, error) {
	_, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ListArticles403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ListArticles401ApplicationProblemPlusJSONResponse(*prob), nil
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
			return openapi.ListArticles422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/articles"),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleListDTO(res)
	if err != nil {
		return nil, err
	}
	return openapi.ListArticles200JSONResponse(dto), nil
}

func (h *Handler) GetArticle(ctx context.Context, request openapi.GetArticleRequestObject) (openapi.GetArticleResponseObject, error) {
	_, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.GetArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetArticle401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	art, err := h.service.GetByID(ctx, idStr)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetArticle404ApplicationProblemPlusJSONResponse(
				httpserver.NotFoundProblem("Article not found.", "/api/v1/articles/"+idStr),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.GetArticle200JSONResponse(dto), nil
}

func (h *Handler) ListPublicArticles(ctx context.Context, request openapi.ListPublicArticlesRequestObject) (openapi.ListPublicArticlesResponseObject, error) {
	filter := PublicListFilter{
		Page:     DefaultPage,
		PageSize: DefaultPageSize,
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
			return openapi.ListPublicArticles422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/public/articles"),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleListDTO(res)
	if err != nil {
		return nil, err
	}
	return openapi.ListPublicArticles200JSONResponse(dto), nil
}

func (h *Handler) GetPublicArticleBySlug(ctx context.Context, request openapi.GetPublicArticleBySlugRequestObject) (openapi.GetPublicArticleBySlugResponseObject, error) {
	detail, err := h.service.GetPublicDetailBySlug(ctx, request.Slug)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetPublicArticleBySlug404ApplicationProblemPlusJSONResponse(
				httpserver.NotFoundProblem("Article not found.", "/api/v1/public/articles/"+request.Slug),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(detail.Article)
	if err != nil {
		return nil, err
	}
	embeddedEvents := []openapi.Event{}
	if h.listPublicEventDTOs != nil && len(detail.EmbeddedEventIDs) > 0 {
		fetched, fetchErr := h.listPublicEventDTOs(ctx, detail.EmbeddedEventIDs)
		if fetchErr != nil {
			return nil, fetchErr
		}
		byID := make(map[string]openapi.Event, len(fetched))
		for _, ev := range fetched {
			byID[ev.Id.String()] = ev
		}
		for _, id := range detail.EmbeddedEventIDs {
			if ev, ok := byID[id]; ok {
				embeddedEvents = append(embeddedEvents, ev)
			}
		}
	}
	relatedArticles, err := httpserver.MapSlice(detail.RelatedArticles, toArticleDTO)
	if err != nil {
		return nil, err
	}
	var prevDTO, nextDTO *openapi.Article
	if detail.PrevArticle != nil {
		p, parseErr := toArticleDTO(*detail.PrevArticle)
		if parseErr != nil {
			return nil, parseErr
		}
		prevDTO = &p
	}
	if detail.NextArticle != nil {
		n, parseErr := toArticleDTO(*detail.NextArticle)
		if parseErr != nil {
			return nil, parseErr
		}
		nextDTO = &n
	}

	return openapi.GetPublicArticleBySlug200JSONResponse(openapi.PublicArticleDetailResponse{
		ArchivedAt:      dto.ArchivedAt,
		Blocks:          dto.Blocks,
		Body:            dto.Body,
		Category:        dto.Category,
		CategoryId:      dto.CategoryId,
		CoverImageAlt:   dto.CoverImageAlt,
		CoverImageUrl:   dto.CoverImageUrl,
		CreatedAt:       dto.CreatedAt,
		CreatedBy:       dto.CreatedBy,
		EmbeddedEvents:  embeddedEvents,
		Excerpt:         dto.Excerpt,
		Featured:        dto.Featured,
		Id:              dto.Id,
		NextArticle:     nextDTO,
		PrevArticle:     prevDTO,
		PublishedAt:     dto.PublishedAt,
		PublishingUnit:  dto.PublishingUnit,
		RelatedArticles: relatedArticles,
		Slug:            dto.Slug,
		Status:          dto.Status,
		Tags:            dto.Tags,
		Title:           dto.Title,
		UpdatedAt:       dto.UpdatedAt,
		UpdatedBy:       dto.UpdatedBy,
	}), nil
}
