package articles

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type ServiceOption func(*Service)

func WithEventReader(reader PublicEventReader) ServiceOption {
	return func(s *Service) {
		s.events = reader
	}
}

type Service struct {
	store    Store
	staff    StaffAuthenticator
	taxonomy TaxonomyReader
	events   PublicEventReader
	now      func() time.Time
}

func NewService(store Store, staff StaffAuthenticator, taxonomy TaxonomyReader, opts ...ServiceOption) *Service {
	s := &Service{
		store:    store,
		staff:    staff,
		taxonomy: taxonomy,
		now:      func() time.Time { return time.Now().UTC() },
	}
	for _, opt := range opts {
		if opt != nil {
			opt(s)
		}
	}
	return s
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
