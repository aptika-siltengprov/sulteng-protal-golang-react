package events

import (
	"context"
	"time"

	"gov-portal/api/internal/platform/content"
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
	if err := content.ValidateAssetURL("coverImageUrl", ev.CoverImageUrl); err != nil {
		return ValidationError{Detail: err.Error()}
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
	return content.NormalizePagination(page, pageSize, DefaultPage, DefaultPageSize, MaxPageSize)
}

func calcTotalPages(total int64, pageSize int) int {
	return content.CalcTotalPages(total, pageSize)
}

func dedupeStrings(in []string) []string {
	return content.DedupeStrings(in)
}
