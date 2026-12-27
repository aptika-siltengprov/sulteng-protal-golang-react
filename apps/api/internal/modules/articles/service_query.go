package articles

import (
	"context"
	"errors"
	"slices"
	"strings"
)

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
