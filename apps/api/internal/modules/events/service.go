package events

import (
	"context"
	"strings"
	"time"

	"gov-portal/api/internal/platform/taxonomyref"
)

type Service struct {
	store    Store
	taxonomy taxonomyref.Reader
	articles ArticleReader
	now      func() time.Time
}

func NewService(store Store, taxonomy taxonomyref.Reader, articles ArticleReader) *Service {
	return &Service{
		store:    store,
		taxonomy: taxonomy,
		articles: articles,
		now:      func() time.Time { return time.Now().UTC() },
	}
}

func (s *Service) validateCategory(ctx context.Context, categoryID *string, prevCategoryID *string) error {
	return taxonomyref.ValidateCategory(ctx, s.taxonomy, "event", categoryID, prevCategoryID, func(detail string) error {
		return ValidationError{Detail: detail}
	})
}

func (s *Service) validateTags(ctx context.Context, tagIDs []string, prevTagIDs []string) error {
	return taxonomyref.ValidateTags(ctx, s.taxonomy, "event", tagIDs, prevTagIDs, func(detail string) error {
		return ValidationError{Detail: detail}
	})
}

func validateURLs(ev Event) error {
	if err := validateHTTPURL("onlineUrl", ev.OnlineUrl); err != nil {
		return err
	}
	if err := validateHTTPURL("registrationUrl", ev.RegistrationUrl); err != nil {
		return err
	}
	if err := validateHTTPURL("coverImageUrl", ev.CoverImageUrl); err != nil {
		return err
	}
	return nil
}

func validatePublishRequirements(ev Event) error {
	if ev.Status != StatusPublished {
		return nil
	}
	if (ev.AttendanceMode == AttendanceInPerson || ev.AttendanceMode == AttendanceHybrid) && ev.VenueName == nil {
		return ValidationError{Detail: "venueName is required when publishing an in_person or hybrid event."}
	}
	if (ev.AttendanceMode == AttendanceOnline || ev.AttendanceMode == AttendanceHybrid) && ev.OnlineUrl == nil {
		return ValidationError{Detail: "onlineUrl is required when publishing an online or hybrid event."}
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
