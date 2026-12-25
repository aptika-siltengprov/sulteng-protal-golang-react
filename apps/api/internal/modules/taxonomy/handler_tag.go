package taxonomy

import (
	"context"
	"errors"
	"fmt"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
)

func (h *Handler) ListTags(ctx context.Context, request openapi.ListTagsRequestObject) (openapi.ListTagsResponseObject, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ListTags403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ListTags401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	filter := TagListFilter{Status: StatusActive}
	if request.Params.Status != nil {
		filter.Status = string(*request.Params.Status)
	}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}

	if filter.Status != StatusActive && !identity.CanManageTaxonomy() {
		return openapi.ListTags403ApplicationProblemPlusJSONResponse(
			forbiddenProblem("Archived tags require administrator or operator access."),
		), nil
	}

	tags, err := h.service.ListTags(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListTags422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/tags"),
			), nil
		}
		return nil, err
	}

	items, err := toTagDTOs(tags)
	if err != nil {
		return nil, err
	}
	return openapi.ListTags200JSONResponse{Items: items}, nil
}

func (h *Handler) CreateTag(ctx context.Context, request openapi.CreateTagRequestObject) (openapi.CreateTagResponseObject, error) {
	if _, prob, err := h.authenticate(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.CreateTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.CreateTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	const instance = "/api/v1/tags"
	if request.Body == nil {
		return openapi.CreateTag422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}

	created, err := h.service.CreateTag(ctx, CreateTagInput{
		Name:        request.Body.Name,
		Slug:        request.Body.Slug,
		Description: request.Body.Description,
	})
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateTag422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrTagSlugTaken) {
			return openapi.CreateTag409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	dto, err := toTagDTO(created)
	if err != nil {
		return nil, err
	}
	return openapi.CreateTag201JSONResponse(dto), nil
}

func (h *Handler) GetTag(ctx context.Context, request openapi.GetTagRequestObject) (openapi.GetTagResponseObject, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.GetTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/tags/" + id
	tag, err := h.service.GetTagByID(ctx, id)
	if err != nil {
		if errors.Is(err, ErrTagNotFound) {
			return openapi.GetTag404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		return nil, err
	}
	if tag.ArchivedAt != nil && !identity.CanManageTaxonomy() {
		return openapi.GetTag403ApplicationProblemPlusJSONResponse(
			forbiddenProblem("Archived tags require administrator or operator access."),
		), nil
	}

	dto, err := toTagDTO(tag)
	if err != nil {
		return nil, err
	}
	return openapi.GetTag200JSONResponse(dto), nil
}

func (h *Handler) UpdateTag(ctx context.Context, request openapi.UpdateTagRequestObject) (openapi.UpdateTagResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.UpdateTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/tags/" + id
	if request.Body == nil {
		return openapi.UpdateTag422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}
	if request.Body.Name.Set && request.Body.Name.Null {
		return openapi.UpdateTag422ApplicationProblemPlusJSONResponse(
			validationProblem("Name cannot be null.", instance),
		), nil
	}
	if request.Body.Slug.Set && request.Body.Slug.Null {
		return openapi.UpdateTag422ApplicationProblemPlusJSONResponse(
			validationProblem("Slug cannot be null.", instance),
		), nil
	}

	updated, err := h.service.UpdateTag(ctx, UpdateTagInput{
		ID:          id,
		Name:        request.Body.Name.Pointer(),
		Slug:        request.Body.Slug.Pointer(),
		Description: request.Body.Description.Pointer(),
		HasDesc:     request.Body.Description.Set,
	})
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateTag422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrTagNotFound) {
			return openapi.UpdateTag404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrTagSlugTaken) {
			return openapi.UpdateTag409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	dto, err := toTagDTO(updated)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateTag200JSONResponse(dto), nil
}

func (h *Handler) DeleteTag(ctx context.Context, request openapi.DeleteTagRequestObject) (openapi.DeleteTagResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.DeleteTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.DeleteTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/tags/" + id
	if err := h.service.DeleteTag(ctx, id); err != nil {
		if errors.Is(err, ErrTagNotFound) {
			return openapi.DeleteTag404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrTagInUse) {
			return openapi.DeleteTag409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}
	return openapi.DeleteTag204Response{}, nil
}

func (h *Handler) ArchiveTag(ctx context.Context, request openapi.ArchiveTagRequestObject) (openapi.ArchiveTagResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.ArchiveTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ArchiveTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/tags/" + id + "/archive"
	archived, err := h.service.ArchiveTag(ctx, id)
	if err != nil {
		if errors.Is(err, ErrTagNotFound) {
			return openapi.ArchiveTag404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toTagDTO(archived)
	if err != nil {
		return nil, err
	}
	return openapi.ArchiveTag200JSONResponse(dto), nil
}

func (h *Handler) RestoreTag(ctx context.Context, request openapi.RestoreTagRequestObject) (openapi.RestoreTagResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.RestoreTag403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.RestoreTag401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/tags/" + id + "/restore"
	restored, err := h.service.RestoreTag(ctx, id)
	if err != nil {
		if errors.Is(err, ErrTagNotFound) {
			return openapi.RestoreTag404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toTagDTO(restored)
	if err != nil {
		return nil, err
	}
	return openapi.RestoreTag200JSONResponse(dto), nil
}

func (h *Handler) ListPublicTags(ctx context.Context, request openapi.ListPublicTagsRequestObject) (openapi.ListPublicTagsResponseObject, error) {
	filter := TagListFilter{Status: StatusActive}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}

	tags, err := h.service.ListTags(ctx, filter)
	if err != nil {
		return nil, err
	}
	items, err := toTagDTOs(tags)
	if err != nil {
		return nil, err
	}
	return openapi.ListPublicTags200JSONResponse{Items: items}, nil
}

func (h *Handler) GetPublicTagBySlug(ctx context.Context, request openapi.GetPublicTagBySlugRequestObject) (openapi.GetPublicTagBySlugResponseObject, error) {
	instance := "/api/v1/public/tags/" + request.Slug
	tag, err := h.service.GetTagBySlug(ctx, request.Slug)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.GetPublicTagBySlug422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrTagNotFound) {
			return openapi.GetPublicTagBySlug404ApplicationProblemPlusJSONResponse(tagNotFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toTagDTO(tag)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicTagBySlug200JSONResponse(dto), nil
}

func toTagDTOs(tags []Tag) ([]openapi.Tag, error) {
	items := make([]openapi.Tag, 0, len(tags))
	for _, t := range tags {
		dto, err := toTagDTO(t)
		if err != nil {
			return nil, err
		}
		items = append(items, dto)
	}
	return items, nil
}

func toTagDTO(t Tag) (openapi.Tag, error) {
	var id openapi_types.UUID
	if err := id.UnmarshalText([]byte(t.ID)); err != nil {
		return openapi.Tag{}, fmt.Errorf("parse tag id: %w", err)
	}
	return openapi.Tag{
		Id:          id,
		Name:        t.Name,
		Slug:        t.Slug,
		Description: t.Description,
		Status:      openapi.TagStatus(t.Status()),
		UsageCount:  t.UsageCount,
		ArchivedAt:  t.ArchivedAt,
		CreatedAt:   t.CreatedAt,
		UpdatedAt:   t.UpdatedAt,
	}, nil
}

func tagNotFoundProblem(instance string) openapi.ProblemDetails {
	return newProblem(404, "https://gov-portal.local/problems/not-found", "Not Found", "Tag not found.", instance)
}
