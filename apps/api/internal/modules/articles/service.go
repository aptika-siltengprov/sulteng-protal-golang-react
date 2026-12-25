package articles

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type Service struct {
	store    Store
	staff    StaffAuthenticator
	taxonomy TaxonomyReader
	now      func() time.Time
}

func NewService(store Store, staff StaffAuthenticator, taxonomy TaxonomyReader) *Service {
	return &Service{
		store:    store,
		staff:    staff,
		taxonomy: taxonomy,
		now:      func() time.Time { return time.Now().UTC() },
	}
}

func (s *Service) Authenticate(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
	if strings.TrimSpace(staffID) == "" {
		return StaffIdentity{}, ErrUnauthorized
	}
	identity, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}
	if err := platformauth.ValidateSessionIdentity(platformauth.StaffIdentity{
		ID:                    identity.ID,
		IsActive:              identity.IsActive,
		DeletedAt:             identity.DeletedAt,
		MustChangePassword:    identity.MustChangePassword,
		TempPasswordExpiresAt: identity.TempPasswordExpiresAt,
		SessionVersion:        identity.SessionVersion,
		Roles:                 identity.Roles,
	}, sessionVersion, s.now()); err != nil {
		if errors.Is(err, platformauth.ErrPasswordChangeRequired) {
			return StaffIdentity{}, ErrPasswordChangeRequired
		}
		return StaffIdentity{}, ErrUnauthorized
	}
	return identity, nil
}

func (s *Service) Create(ctx context.Context, input CreateInput) (Article, error) {
	title := strings.TrimSpace(input.Title)
	if title == "" {
		return Article{}, ValidationError{Detail: "title is required."}
	}

	rawSlug := title
	if input.Slug != nil && strings.TrimSpace(*input.Slug) != "" {
		rawSlug = *input.Slug
	}
	slug := NormalizeSlug(rawSlug)
	if slug == "" {
		return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
	}

	status := StatusDraft
	if input.Status != nil && strings.TrimSpace(*input.Status) != "" {
		status = strings.TrimSpace(*input.Status)
	}
	if !IsValidStatus(status) {
		return Article{}, ValidationError{Detail: "status must be draft or published."}
	}

	art := Article{
		Title:         title,
		Slug:          slug,
		Excerpt:       trimOptionalString(input.Excerpt),
		Body:          trimOptionalString(input.Body),
		CoverImageUrl: trimOptionalString(input.CoverImageUrl),
		CategoryID:    trimOptionalString(input.CategoryID),
		Status:        status,
		CreatedBy:     trimOptionalString(&input.ActorID),
		UpdatedBy:     trimOptionalString(&input.ActorID),
	}

	if err := validateHTTPURL("coverImageUrl", art.CoverImageUrl); err != nil {
		return Article{}, err
	}
	if err := validatePublishRequirements(art); err != nil {
		return Article{}, err
	}

	if status == StatusPublished {
		now := s.now()
		art.PublishedAt = &now
	}

	if err := s.validateCategory(ctx, art.CategoryID, nil); err != nil {
		return Article{}, err
	}
	tagIDs := dedupeStrings(input.TagIDs)
	if err := s.validateTags(ctx, tagIDs, nil); err != nil {
		return Article{}, err
	}

	created, err := s.store.Create(ctx, art, tagIDs)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, created)
}

func (s *Service) GetByID(ctx context.Context, id string) (Article, error) {
	art, err := s.store.GetByID(ctx, id)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}

func (s *Service) GetPublicBySlug(ctx context.Context, slug string) (Article, error) {
	normalized := strings.TrimSpace(slug)
	if normalized == "" {
		return Article{}, ErrNotFound
	}
	art, err := s.store.GetPublicBySlug(ctx, normalized)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}

func (s *Service) ListAdmin(ctx context.Context, filter AdminListFilter) (ListResult, error) {
	if filter.Status != "" && !IsValidStatus(filter.Status) {
		return ListResult{}, ValidationError{Detail: "status must be draft or published."}
	}
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	items, total, err := s.store.ListAdmin(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	hydrated, err := s.hydrateMany(ctx, items)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      hydrated,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalItems: total,
		TotalPages: calcTotalPages(total, filter.PageSize),
	}, nil
}

func (s *Service) ListPublic(ctx context.Context, filter PublicListFilter) (ListResult, error) {
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	if slug := strings.TrimSpace(filter.CategorySlug); slug != "" {
		cat, err := s.taxonomy.GetArticleCategoryBySlug(ctx, slug)
		if err != nil {
			if errors.Is(err, ErrNotFound) {
				return emptyListResult(filter.Page, filter.PageSize), nil
			}
			return ListResult{}, err
		}
		filter.CategoryID = &cat.ID
	}
	if slug := strings.TrimSpace(filter.TagSlug); slug != "" {
		tag, err := s.taxonomy.GetTagBySlug(ctx, slug)
		if err != nil {
			if errors.Is(err, ErrNotFound) {
				return emptyListResult(filter.Page, filter.PageSize), nil
			}
			return ListResult{}, err
		}
		filter.TagID = &tag.ID
	}

	items, total, err := s.store.ListPublic(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	hydrated, err := s.hydrateMany(ctx, items)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      hydrated,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalItems: total,
		TotalPages: calcTotalPages(total, filter.PageSize),
	}, nil
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (Article, error) {
	existing, err := s.store.GetByID(ctx, input.ID)
	if err != nil {
		return Article{}, err
	}
	prevCategoryID := existing.CategoryID
	prevTagIDs := slices.Clone(existing.TagIDs)
	prevStatus := existing.Status

	art := existing
	patch := UpdatePatch{
		ID:        input.ID,
		UpdatedBy: trimOptionalString(&input.ActorID),
	}
	if input.Title.Set {
		trimmed := trimOptionalString(input.Title.Value)
		if trimmed == nil {
			return Article{}, ValidationError{Detail: "title is required."}
		}
		art.Title = *trimmed
		patch.Title = OptionalString{Set: true, Value: trimmed}
	}
	if input.Slug.Set {
		trimmed := trimOptionalString(input.Slug.Value)
		if trimmed == nil {
			return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		slug := NormalizeSlug(*trimmed)
		if slug == "" {
			return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		art.Slug = slug
		patch.Slug = OptionalString{Set: true, Value: &slug}
	}
	if input.Excerpt.Set {
		v := trimOptionalString(input.Excerpt.Value)
		art.Excerpt = v
		patch.Excerpt = OptionalString{Set: true, Value: v}
	}
	if input.Body.Set {
		v := trimOptionalString(input.Body.Value)
		art.Body = v
		patch.Body = OptionalString{Set: true, Value: v}
	}
	if input.CoverImageUrl.Set {
		v := trimOptionalString(input.CoverImageUrl.Value)
		art.CoverImageUrl = v
		patch.CoverImageUrl = OptionalString{Set: true, Value: v}
	}
	if input.CategoryID.Set {
		v := trimOptionalString(input.CategoryID.Value)
		art.CategoryID = v
		patch.CategoryID = OptionalString{Set: true, Value: v}
	}
	if input.Status != nil {
		if !IsValidStatus(*input.Status) {
			return Article{}, ValidationError{Detail: "status must be draft or published."}
		}
		if *input.Status != prevStatus && existing.ArchivedAt != nil {
			return Article{}, ValidationError{Detail: "Archived articles must be restored before changing status."}
		}
		art.Status = *input.Status
		patch.Status = input.Status
	}

	if err := validateHTTPURL("coverImageUrl", art.CoverImageUrl); err != nil {
		return Article{}, err
	}
	if err := validatePublishRequirements(art); err != nil {
		return Article{}, err
	}

	if art.Status == StatusPublished && art.PublishedAt == nil {
		now := s.now()
		art.PublishedAt = &now
		patch.PublishedAt = OptionalTime{Set: true, Value: &now}
	}

	if input.CategoryID.Set {
		if err := s.validateCategory(ctx, art.CategoryID, prevCategoryID); err != nil {
			return Article{}, err
		}
	}
	var tagIDs []string
	if input.TagIDsSet {
		tagIDs = dedupeStrings(input.TagIDs)
		if err := s.validateTags(ctx, tagIDs, prevTagIDs); err != nil {
			return Article{}, err
		}
	}

	updated, err := s.store.Update(ctx, patch, input.TagIDsSet, tagIDs)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, updated)
}

func (s *Service) Archive(ctx context.Context, id string, actorID string) (Article, error) {
	art, err := s.store.Archive(ctx, id, actorID)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}

func (s *Service) Restore(ctx context.Context, id string, actorID string) (Article, error) {
	art, err := s.store.Restore(ctx, id, actorID)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}

func (s *Service) validateCategory(ctx context.Context, categoryID *string, prevCategoryID *string) error {
	if categoryID == nil {
		return nil
	}
	cat, err := s.taxonomy.GetCategoryByID(ctx, *categoryID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return ValidationError{Detail: "Selected category does not exist."}
		}
		return err
	}
	if cat.ContentType != "article" {
		return ValidationError{Detail: "Only article categories can be assigned to an article."}
	}
	unchanged := prevCategoryID != nil && *prevCategoryID == *categoryID
	if cat.ArchivedAt != nil && !unchanged {
		return ValidationError{Detail: "Archived categories cannot be newly assigned to an article."}
	}
	return nil
}

func (s *Service) validateTags(ctx context.Context, tagIDs []string, prevTagIDs []string) error {
	if len(tagIDs) == 0 {
		return nil
	}
	tags, err := s.taxonomy.ListTagsByIDs(ctx, tagIDs)
	if err != nil {
		return err
	}
	if len(tags) != len(tagIDs) {
		return ValidationError{Detail: "One or more selected tags do not exist."}
	}
	for _, tag := range tags {
		if tag.ArchivedAt != nil && !slices.Contains(prevTagIDs, tag.ID) {
			return ValidationError{Detail: "Archived tags cannot be newly assigned to an article."}
		}
	}
	return nil
}

func (s *Service) hydrateOne(ctx context.Context, art Article) (Article, error) {
	items, err := s.hydrateMany(ctx, []Article{art})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (s *Service) hydrateMany(ctx context.Context, items []Article) ([]Article, error) {
	if len(items) == 0 {
		return items, nil
	}
	catIDs := make([]string, 0)
	tagIDs := make([]string, 0)
	for _, art := range items {
		if art.CategoryID != nil {
			catIDs = append(catIDs, *art.CategoryID)
		}
		tagIDs = append(tagIDs, art.TagIDs...)
	}
	catIDs = dedupeStrings(catIDs)
	tagIDs = dedupeStrings(tagIDs)

	catMap := make(map[string]TaxonomyRef, len(catIDs))
	if len(catIDs) > 0 {
		cats, err := s.taxonomy.ListCategoriesByIDs(ctx, catIDs)
		if err != nil {
			return nil, err
		}
		for _, c := range cats {
			catMap[c.ID] = c
		}
	}

	tagMap := make(map[string]TaxonomyRef, len(tagIDs))
	if len(tagIDs) > 0 {
		tags, err := s.taxonomy.ListTagsByIDs(ctx, tagIDs)
		if err != nil {
			return nil, err
		}
		for _, t := range tags {
			tagMap[t.ID] = t
		}
	}

	out := make([]Article, len(items))
	for i, art := range items {
		if art.CategoryID != nil {
			if ref, ok := catMap[*art.CategoryID]; ok {
				refCopy := ref
				art.Category = &refCopy
			}
		}
		art.Tags = make([]TaxonomyRef, 0, len(art.TagIDs))
		for _, tid := range art.TagIDs {
			if ref, ok := tagMap[tid]; ok {
				art.Tags = append(art.Tags, ref)
			}
		}
		slices.SortFunc(art.Tags, func(a, b TaxonomyRef) int {
			if cmp := strings.Compare(a.Name, b.Name); cmp != 0 {
				return cmp
			}
			return strings.Compare(a.ID, b.ID)
		})
		out[i] = art
	}
	return out, nil
}

func emptyListResult(page, pageSize int) ListResult {
	return ListResult{
		Items:      []Article{},
		Page:       page,
		PageSize:   pageSize,
		TotalItems: 0,
		TotalPages: 0,
	}
}

func validatePublishRequirements(art Article) error {
	if art.Status != StatusPublished {
		return nil
	}
	if art.Body == nil || strings.TrimSpace(*art.Body) == "" {
		return ValidationError{Detail: "body is required when publishing an article."}
	}
	return nil
}

func normalizePagination(page, pageSize int) (int, int) {
	if page < 1 {
		page = DefaultPage
	}
	if pageSize < 1 {
		pageSize = DefaultPageSize
	}
	if pageSize > MaxPageSize {
		pageSize = MaxPageSize
	}
	return page, pageSize
}

func calcTotalPages(total int64, pageSize int) int {
	if total == 0 {
		return 0
	}
	pages := int(total) / pageSize
	if int(total)%pageSize != 0 {
		pages++
	}
	return pages
}

func dedupeStrings(in []string) []string {
	if len(in) == 0 {
		return nil
	}
	seen := make(map[string]struct{}, len(in))
	out := make([]string, 0, len(in))
	for _, raw := range in {
		trimmed := strings.TrimSpace(raw)
		if trimmed == "" {
			continue
		}
		if _, ok := seen[trimmed]; ok {
			continue
		}
		seen[trimmed] = struct{}{}
		out = append(out, trimmed)
	}
	return out
}
