package events

import (
	"context"
	"errors"
	"strings"

	"gov-portal/api/internal/platform/taxonomyref"
)

func (s *Service) GetByID(ctx context.Context, id string) (Event, error) {
	ev, err := s.store.GetByID(ctx, id)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev, false)
}

func (s *Service) GetPublicBySlug(ctx context.Context, slug string) (Event, error) {
	normalized := strings.TrimSpace(slug)
	if normalized == "" {
		return Event{}, ErrNotFound
	}
	ev, err := s.store.GetPublicBySlug(ctx, normalized)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev, true)
}

func (s *Service) ListPublicByIDs(ctx context.Context, ids []string) ([]Event, error) {
	unique := dedupeStrings(ids)
	if len(unique) == 0 {
		return []Event{}, nil
	}
	items, err := s.store.ListPublicByIDs(ctx, unique)
	if err != nil {
		return nil, err
	}
	return s.hydrateMany(ctx, items, true)
}

func (s *Service) ListAdmin(ctx context.Context, filter AdminListFilter) (ListResult, error) {
	if filter.Status != "" && !IsValidStatus(filter.Status) {
		return ListResult{}, ValidationError{Detail: "status must be draft, published, or cancelled."}
	}
	if filter.AttendanceMode != "" && !IsValidAttendanceMode(filter.AttendanceMode) {
		return ListResult{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
	}
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	items, total, err := s.store.ListAdmin(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	hydrated, err := s.hydrateMany(ctx, items, false)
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
	if filter.AttendanceMode != "" && !IsValidAttendanceMode(filter.AttendanceMode) {
		return ListResult{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
	}
	if filter.Timeframe == "" {
		filter.Timeframe = TimeframeAll
	}
	if !IsValidTimeframe(filter.Timeframe) {
		return ListResult{}, ValidationError{Detail: "timeframe must be upcoming, past, or all."}
	}
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	if slug := strings.TrimSpace(filter.CategorySlug); slug != "" {
		cat, err := s.taxonomy.GetCategoryByContentTypeAndSlug(ctx, "event", slug)
		if err != nil {
			if errors.Is(err, taxonomyref.ErrNotFound) {
				return emptyListResult(filter.Page, filter.PageSize), nil
			}
			return ListResult{}, err
		}
		filter.CategoryID = &cat.ID
	}
	if slug := strings.TrimSpace(filter.TagSlug); slug != "" {
		tag, err := s.taxonomy.GetTagBySlug(ctx, slug)
		if err != nil {
			if errors.Is(err, taxonomyref.ErrNotFound) {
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
	hydrated, err := s.hydrateMany(ctx, items, true)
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

func (s *Service) hydrateOne(ctx context.Context, ev Event, publicOnly bool) (Event, error) {
	items, err := s.hydrateMany(ctx, []Event{ev}, publicOnly)
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (s *Service) hydrateMany(ctx context.Context, items []Event, publicOnly bool) ([]Event, error) {
	if len(items) == 0 {
		return items, nil
	}
	catIDs := make([]string, 0)
	tagIDs := make([]string, 0)
	articleIDs := make([]string, 0)
	for _, ev := range items {
		if ev.CategoryID != nil {
			catIDs = append(catIDs, *ev.CategoryID)
		}
		if ev.RelatedArticleID != nil {
			articleIDs = append(articleIDs, *ev.RelatedArticleID)
		}
		tagIDs = append(tagIDs, ev.TagIDs...)
	}
	catIDs = dedupeStrings(catIDs)
	tagIDs = dedupeStrings(tagIDs)
	articleIDs = dedupeStrings(articleIDs)

	catMap, err := taxonomyref.LoadCategoriesMap(ctx, s.taxonomy, catIDs)
	if err != nil {
		return nil, err
	}

	tagMap, err := taxonomyref.LoadTagsMap(ctx, s.taxonomy, tagIDs)
	if err != nil {
		return nil, err
	}

	articleMap := make(map[string]ArticleInfo, len(articleIDs))
	if s.articles != nil && len(articleIDs) > 0 {
		arts, err := s.articles.ListByIDs(ctx, articleIDs)
		if err != nil {
			return nil, err
		}
		for _, a := range arts {
			articleMap[a.ID] = a
		}
	}

	out := make([]Event, len(items))
	for i, ev := range items {
		if ev.CategoryID != nil {
			if ref, ok := catMap[*ev.CategoryID]; ok {
				refCopy := ref
				ev.Category = &refCopy
			}
		}
		if ev.RelatedArticleID != nil {
			if art, ok := articleMap[*ev.RelatedArticleID]; ok && (!publicOnly || art.IsPublic()) {
				ev.RelatedArticle = &ArticleRef{
					ID:    art.ID,
					Slug:  art.Slug,
					Title: art.Title,
				}
			} else if publicOnly {
				ev.RelatedArticleID = nil
			}
		}
		if ev.Rundown == nil {
			ev.Rundown = []RundownItem{}
		}
		if ev.Speakers == nil {
			ev.Speakers = []Speaker{}
		}
		if ev.Requirements == nil {
			ev.Requirements = []string{}
		}
		if ev.Benefits == nil {
			ev.Benefits = []string{}
		}
		ev.Tags = taxonomyref.ResolveTags(ev.TagIDs, tagMap)
		out[i] = ev
	}
	return out, nil
}

func emptyListResult(page, pageSize int) ListResult {
	return ListResult{
		Items:      []Event{},
		Page:       page,
		PageSize:   pageSize,
		TotalItems: 0,
		TotalPages: 0,
	}
}
