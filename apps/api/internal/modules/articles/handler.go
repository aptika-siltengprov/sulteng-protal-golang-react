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
	if !identity.CanManageArticles() {
		p := forbiddenProblem("Administrator or editor access required.")
		return StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}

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
				validationProblem(valErr.Detail, "/api/v1/articles"),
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
			validationProblem("Request body is required.", "/api/v1/articles"),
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
				conflictProblem(err.Error(), "/api/v1/articles"),
			), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.CreateArticle422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, "/api/v1/articles"),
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
				notFoundProblem("/api/v1/articles/" + idStr),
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
			validationProblem("Request body is required.", instance),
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
			return openapi.UpdateArticle404ApplicationProblemPlusJSONResponse(notFoundProblem(instance)), nil
		}
		if errors.Is(err, ErrSlugTaken) {
			return openapi.UpdateArticle409ApplicationProblemPlusJSONResponse(conflictProblem(err.Error(), instance)), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateArticle422ApplicationProblemPlusJSONResponse(validationProblem(valErr.Detail, instance)), nil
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
				notFoundProblem("/api/v1/articles/" + idStr + "/archive"),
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
				notFoundProblem("/api/v1/articles/" + idStr + "/restore"),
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
				validationProblem(valErr.Detail, "/api/v1/public/articles"),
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
	art, err := h.service.GetPublicBySlug(ctx, request.Slug)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return openapi.GetPublicArticleBySlug404ApplicationProblemPlusJSONResponse(
				notFoundProblem("/api/v1/public/articles/" + request.Slug),
			), nil
		}
		return nil, err
	}

	dto, err := toArticleDTO(art)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicArticleBySlug200JSONResponse(dto), nil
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
		if parseErr == nil {
			dto.CreatedBy = &uid
		}
	}
	if art.UpdatedBy != nil {
		uid, parseErr := uuid.Parse(*art.UpdatedBy)
		if parseErr == nil {
			dto.UpdatedBy = &uid
		}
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

func unauthorizedProblem() openapi.ProblemDetails {
	return httpserver.UnauthorizedProblem()
}

func forbiddenProblem(detail string) openapi.ProblemDetails {
	return httpserver.ForbiddenProblem(detail)
}

func passwordChangeRequiredProblem() openapi.ProblemDetails {
	return httpserver.PasswordChangeRequiredProblem()
}

func notFoundProblem(instance string) openapi.ProblemDetails {
	return httpserver.NotFoundProblem("Article not found.", instance)
}

func conflictProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ConflictProblem(detail, instance)
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return httpserver.ValidationProblem(detail, instance)
}
