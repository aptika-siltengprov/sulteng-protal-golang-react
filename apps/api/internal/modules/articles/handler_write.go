package articles

import (
	"context"
	"errors"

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
	input := CreateInput{
		Title:         body.Title,
		Slug:          body.Slug,
		Excerpt:       body.Excerpt,
		Body:          body.Body,
		CoverImageUrl: body.CoverImageUrl,
		ActorID:       identity.ID,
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
		ID:            idStr,
		Title:         toOptionalString(body.Title),
		Slug:          toOptionalString(body.Slug),
		Excerpt:       toOptionalString(body.Excerpt),
		Body:          toOptionalString(body.Body),
		CoverImageUrl: toOptionalString(body.CoverImageUrl),
		CategoryID:    toOptionalString(body.CategoryId),
		ActorID:       identity.ID,
	}
	if body.Status != nil {
		s := string(*body.Status)
		input.Status = &s
	}
	if body.TagIds != nil {
		input.TagIDsSet = true
		input.TagIDs = uuidsToStrings(*body.TagIds)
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

func (h *Handler) ArchiveArticle(ctx context.Context, request openapi.ArchiveArticleRequestObject) (openapi.ArchiveArticleResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ArchiveArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ArchiveArticle401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	art, err := h.service.Archive(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.ArchiveArticle404ApplicationProblemPlusJSONResponse(
				httpserver.NotFoundProblem("Article not found.", "/api/v1/articles/"+idStr+"/archive"),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.ArchiveArticle200JSONResponse(dto), nil
}

func (h *Handler) RestoreArticle(ctx context.Context, request openapi.RestoreArticleRequestObject) (openapi.RestoreArticleResponseObject, error) {
	identity, prob, err := h.requireEditor(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.RestoreArticle403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.RestoreArticle401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	idStr := request.Id.String()
	art, err := h.service.Restore(ctx, idStr, identity.ID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.RestoreArticle404ApplicationProblemPlusJSONResponse(
				httpserver.NotFoundProblem("Article not found.", "/api/v1/articles/"+idStr+"/restore"),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.RestoreArticle200JSONResponse(dto), nil
}
