package articles

import (
	"context"
	"errors"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

func (h *Handler) CreateArticle(ctx context.Context, request openapi.CreateArticleRequestObject) (openapi.CreateArticleResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.CreateArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.CreateArticle401ApplicationProblemPlusJSONResponse(*prob), nil
	}
	if request.Body == nil {
		return openapi.CreateArticle422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", "/api/v1/articles"),
		), nil
	}

	body := request.Body
	blocks, err := blocksFromDTO(body.Blocks)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateArticle422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/articles"),
			), nil
		}
		return nil, err
	}
	input := CreateInput{
		Title:          body.Title,
		Slug:           body.Slug,
		Excerpt:        body.Excerpt,
		Body:           body.Body,
		CoverImageUrl:  body.CoverImageUrl,
		CoverImageAlt:  body.CoverImageAlt,
		PublishingUnit: body.PublishingUnit,
		Featured:       body.Featured,
		Blocks:         blocks,
		ActorID:        identity.ID,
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

	art, err := h.service.Create(ctx, input)
	if err != nil {
		if errors.Is(err, ErrSlugTaken) {
			return openapi.CreateArticle409ApplicationProblemPlusJSONResponse(
				httpserver.ConflictProblem(err.Error(), "/api/v1/articles"),
			), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateArticle422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Detail, "/api/v1/articles"),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.CreateArticle201JSONResponse(dto), nil
}

func (h *Handler) UpdateArticle(ctx context.Context, request openapi.UpdateArticleRequestObject) (openapi.UpdateArticleResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.UpdateArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateArticle401ApplicationProblemPlusJSONResponse(*prob), nil
	}
	idStr := request.Id.String()
	instance := "/api/v1/articles/" + idStr
	if request.Body == nil {
		return openapi.UpdateArticle422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", instance),
		), nil
	}

	body := request.Body
	input := UpdateInput{
		ID:             idStr,
		Title:          toOptionalString(body.Title),
		Slug:           toOptionalString(body.Slug),
		Excerpt:        toOptionalString(body.Excerpt),
		Body:           toOptionalString(body.Body),
		CoverImageUrl:  toOptionalString(body.CoverImageUrl),
		CoverImageAlt:  toOptionalString(body.CoverImageAlt),
		PublishingUnit: toOptionalString(body.PublishingUnit),
		Featured:       body.Featured,
		CategoryID:     toOptionalString(body.CategoryId),
		ActorID:        identity.ID,
	}
	if body.Blocks != nil {
		blocks, err := blocksFromDTO(body.Blocks)
		if err != nil {
			var valErr ValidationError
			if errors.As(err, &valErr) {
				return openapi.UpdateArticle422ApplicationProblemPlusJSONResponse(
					httpserver.ValidationProblem(valErr.Detail, instance),
				), nil
			}
			return nil, err
		}
		input.BlocksSet = true
		input.Blocks = blocks
	}
	if body.Status != nil {
		s := string(*body.Status)
		input.Status = &s
	}
	if body.TagIds != nil {
		input.TagIDsSet = true
		input.TagIDs = httpserver.UUIDsToStrings(*body.TagIds)
	}

	art, err := h.service.Update(ctx, input)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateArticle404ApplicationProblemPlusJSONResponse(httpserver.NotFoundProblem("Article not found.", instance)), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.UpdateArticle409ApplicationProblemPlusJSONResponse(httpserver.ConflictProblem(err.Error(), instance)), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateArticle422ApplicationProblemPlusJSONResponse(httpserver.ValidationProblem(valErr.Detail, instance)), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateArticle200JSONResponse(dto), nil
}

func (h *Handler) runArticleAction(
	ctx context.Context,
	id openapi_types.UUID,
	suffix string,
	action func(ctx context.Context, id, actorID string) (Article, error),
) (openapi.Article, *openapi.ProblemDetails, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil || prob != nil {
		return openapi.Article{}, prob, err
	}

	idStr := id.String()
	art, err := action(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			p := httpserver.NotFoundProblem("Article not found.", "/api/v1/articles/"+idStr+suffix)
			return openapi.Article{}, &p, nil
		}
		return openapi.Article{}, nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return openapi.Article{}, nil, err
	}
	return dto, nil, nil
}

func (h *Handler) ArchiveArticle(ctx context.Context, request openapi.ArchiveArticleRequestObject) (openapi.ArchiveArticleResponseObject, error) {
	dto, prob, err := h.runArticleAction(ctx, request.Id, "/archive", h.service.Archive)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.ArchiveArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.ArchiveArticle404ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.ArchiveArticle401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.ArchiveArticle200JSONResponse(dto), nil
}

func (h *Handler) RestoreArticle(ctx context.Context, request openapi.RestoreArticleRequestObject) (openapi.RestoreArticleResponseObject, error) {
	dto, prob, err := h.runArticleAction(ctx, request.Id, "/restore", h.service.Restore)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		switch prob.Status {
		case 403:
			return openapi.RestoreArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		case 404:
			return openapi.RestoreArticle404ApplicationProblemPlusJSONResponse(*prob), nil
		default:
			return openapi.RestoreArticle401ApplicationProblemPlusJSONResponse(*prob), nil
		}
	}
	return openapi.RestoreArticle200JSONResponse(dto), nil
}
