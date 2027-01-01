package articles

import (
	"context"
	"time"

	"gov-portal/api/internal/platform/content"
	"gov-portal/api/internal/platform/taxonomyref"
)

type Service struct {
	store    Store
	taxonomy taxonomyref.Reader
	now      func() time.Time
}

func NewService(store Store, taxonomy taxonomyref.Reader) *Service {
	return &Service{
		store:    store,
		taxonomy: taxonomy,
		now:      func() time.Time { return time.Now().UTC() },
	}
}

func (s *Service) validateCategory(ctx context.Context, categoryID *string, prevCategoryID *string) error {
	return taxonomyref.ValidateCategory(ctx, s.taxonomy, "article", categoryID, prevCategoryID, func(detail string) error {
		return ValidationError{Detail: detail}
	})
}

func (s *Service) validateTags(ctx context.Context, tagIDs []string, prevTagIDs []string) error {
	return taxonomyref.ValidateTags(ctx, s.taxonomy, "article", tagIDs, prevTagIDs, func(detail string) error {
		return ValidationError{Detail: detail}
	})
}

func normalizePagination(page, pageSize int) (int, int) {
	return content.NormalizePagination(page, pageSize, DefaultPage, DefaultPageSize, MaxPageSize)
}

func calcTotalPages(total int64, pageSize int) int {
	return content.CalcTotalPages(total, pageSize)
}

func dedupeStrings(in []string) []string {
	return content.DedupeStrings(in)
}
