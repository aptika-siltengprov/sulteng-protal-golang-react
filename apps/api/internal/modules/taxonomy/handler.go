package taxonomy

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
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

func (h *Handler) authenticate(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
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
	return identity, nil, nil
}

func (h *Handler) requireManager(ctx context.Context) (StaffIdentity, *openapi.ProblemDetails, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil || prob != nil {
		return StaffIdentity{}, prob, err
	}
	if !identity.CanManageTaxonomy() {
		p := forbiddenProblem("Administrator or operator access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

func (h *Handler) ListCategories(ctx context.Context, request openapi.ListCategoriesRequestObject) (openapi.ListCategoriesResponseObject, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.ListCategories403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ListCategories401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	filter := ListFilter{Status: StatusActive}
	if request.Params.ContentType != nil {
		filter.ContentType = string(*request.Params.ContentType)
	}
	if request.Params.Status != nil {
		filter.Status = string(*request.Params.Status)
	}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}

	if filter.Status != StatusActive && !identity.CanManageTaxonomy() {
		return openapi.ListCategories403ApplicationProblemPlusJSONResponse(
			forbiddenProblem("Archived categories require administrator or operator access."),
		), nil
	}

	categories, err := h.service.List(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListCategories422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/categories"),
			), nil
		}
		return nil, err
	}

	items, err := toCategoryDTOs(categories)
	if err != nil {
		return nil, err
	}
	return openapi.ListCategories200JSONResponse{Items: items}, nil
}

func (h *Handler) CreateCategory(ctx context.Context, request openapi.CreateCategoryRequestObject) (openapi.CreateCategoryResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.CreateCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.CreateCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	const instance = "/api/v1/categories"
	if request.Body == nil {
		return openapi.CreateCategory422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}

	created, err := h.service.Create(ctx, CreateInput{
		ContentType: string(request.Body.ContentType),
		Name:        request.Body.Name,
		Slug:        request.Body.Slug,
		Description: request.Body.Description,
	})
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateCategory422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.CreateCategory409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	dto, err := toCategoryDTO(created)
	if err != nil {
		return nil, err
	}
	return openapi.CreateCategory201JSONResponse(dto), nil
}

func (h *Handler) GetCategory(ctx context.Context, request openapi.GetCategoryRequestObject) (openapi.GetCategoryResponseObject, error) {
	identity, prob, err := h.authenticate(ctx)
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 403 {
			return openapi.GetCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/categories/" + id
	category, err := h.service.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetCategory404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		return nil, err
	}
	if category.ArchivedAt != nil && !identity.CanManageTaxonomy() {
		return openapi.GetCategory403ApplicationProblemPlusJSONResponse(
			forbiddenProblem("Archived categories require administrator or operator access."),
		), nil
	}

	dto, err := toCategoryDTO(category)
	if err != nil {
		return nil, err
	}
	return openapi.GetCategory200JSONResponse(dto), nil
}

func (h *Handler) UpdateCategory(ctx context.Context, request openapi.UpdateCategoryRequestObject) (openapi.UpdateCategoryResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.UpdateCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/categories/" + id
	if request.Body == nil {
		return openapi.UpdateCategory422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}
	if request.Body.Name.Set && request.Body.Name.Null {
		return openapi.UpdateCategory422ApplicationProblemPlusJSONResponse(
			validationProblem("Name cannot be null.", instance),
		), nil
	}
	if request.Body.Slug.Set && request.Body.Slug.Null {
		return openapi.UpdateCategory422ApplicationProblemPlusJSONResponse(
			validationProblem("Slug cannot be null.", instance),
		), nil
	}

	input := UpdateInput{
		ID:          id,
		Name:        request.Body.Name.Pointer(),
		Slug:        request.Body.Slug.Pointer(),
		Description: request.Body.Description.Pointer(),
		HasDesc:     request.Body.Description.Set,
	}
	if request.Body.ContentType != nil {
		ct := string(*request.Body.ContentType)
		input.ContentType = &ct
	}

	updated, err := h.service.Update(ctx, input)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateCategory422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.UpdateCategory404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.UpdateCategory409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	dto, err := toCategoryDTO(updated)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateCategory200JSONResponse(dto), nil
}

func (h *Handler) DeleteCategory(ctx context.Context, request openapi.DeleteCategoryRequestObject) (openapi.DeleteCategoryResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.DeleteCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.DeleteCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/categories/" + id
	if err := h.service.Delete(ctx, id); err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.DeleteCategory404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrCategoryInUse) {
			return openapi.DeleteCategory409ApplicationProblemPlusJSONResponse(
				conflictProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}
	return openapi.DeleteCategory204Response{}, nil
}

func (h *Handler) ArchiveCategory(ctx context.Context, request openapi.ArchiveCategoryRequestObject) (openapi.ArchiveCategoryResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.ArchiveCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.ArchiveCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/categories/" + id + "/archive"
	archived, err := h.service.Archive(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.ArchiveCategory404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toCategoryDTO(archived)
	if err != nil {
		return nil, err
	}
	return openapi.ArchiveCategory200JSONResponse(dto), nil
}

func (h *Handler) RestoreCategory(ctx context.Context, request openapi.RestoreCategoryRequestObject) (openapi.RestoreCategoryResponseObject, error) {
	if _, prob, err := h.requireManager(ctx); err != nil {
		return nil, err
	} else if prob != nil {
		if prob.Status == 403 {
			return openapi.RestoreCategory403ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.RestoreCategory401ApplicationProblemPlusJSONResponse(*prob), nil
	}

	id := request.Id.String()
	instance := "/api/v1/categories/" + id + "/restore"
	restored, err := h.service.Restore(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.RestoreCategory404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toCategoryDTO(restored)
	if err != nil {
		return nil, err
	}
	return openapi.RestoreCategory200JSONResponse(dto), nil
}

func (h *Handler) ListPublicCategories(ctx context.Context, request openapi.ListPublicCategoriesRequestObject) (openapi.ListPublicCategoriesResponseObject, error) {
	filter := ListFilter{Status: StatusActive}
	if request.Params.ContentType != nil {
		filter.ContentType = string(*request.Params.ContentType)
	}
	if request.Params.Search != nil {
		filter.Search = *request.Params.Search
	}

	categories, err := h.service.List(ctx, filter)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.ListPublicCategories422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/public/categories"),
			), nil
		}
		return nil, err
	}
	items, err := toCategoryDTOs(categories)
	if err != nil {
		return nil, err
	}
	return openapi.ListPublicCategories200JSONResponse{Items: items}, nil
}

func (h *Handler) GetPublicCategoryBySlug(ctx context.Context, request openapi.GetPublicCategoryBySlugRequestObject) (openapi.GetPublicCategoryBySlugResponseObject, error) {
	contentType := string(request.ContentType)
	instance := "/api/v1/public/categories/" + contentType + "/" + request.Slug
	category, err := h.service.GetByContentTypeAndSlug(ctx, contentType, request.Slug)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.GetPublicCategoryBySlug422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrNotFound) {
			return openapi.GetPublicCategoryBySlug404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		return nil, err
	}
	dto, err := toCategoryDTO(category)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicCategoryBySlug200JSONResponse(dto), nil
}

func toCategoryDTOs(categories []Category) ([]openapi.Category, error) {
	items := make([]openapi.Category, 0, len(categories))
	for _, c := range categories {
		dto, err := toCategoryDTO(c)
		if err != nil {
			return nil, err
		}
		items = append(items, dto)
	}
	return items, nil
}

func toCategoryDTO(c Category) (openapi.Category, error) {
	var id openapi_types.UUID
	if err := id.UnmarshalText([]byte(c.ID)); err != nil {
		return openapi.Category{}, fmt.Errorf("parse category id: %w", err)
	}
	return openapi.Category{
		Id:          id,
		ContentType: openapi.ContentType(c.ContentType),
		Name:        c.Name,
		Slug:        c.Slug,
		Description: c.Description,
		Status:      openapi.CategoryStatus(c.Status()),
		UsageCount:  c.UsageCount,
		ArchivedAt:  c.ArchivedAt,
		CreatedAt:   c.CreatedAt,
		UpdatedAt:   c.UpdatedAt,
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

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ValidationProblem(detail, instance)
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Category not found.", instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ConflictProblem(detail, instance)
}
