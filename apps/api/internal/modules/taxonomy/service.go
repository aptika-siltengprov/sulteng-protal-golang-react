package taxonomy

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type ServiceOption func(*Service)

func WithServiceClock(now func() time.Time) ServiceOption {
	return func(s *Service) {
		if now != nil {
			s.now = now
		}
	}
}

type Service struct {
	store Store
	auth  StaffAuthenticator
	usage UsageChecker
	now   func() time.Time
}

func NewService(store Store, auth StaffAuthenticator, usage UsageChecker, opts ...ServiceOption) *Service {
	if usage == nil {
		usage = ZeroUsageChecker{}
	}
	s := &Service{
		store: store,
		auth:  auth,
		usage: usage,
		now:   time.Now,
	}
	for _, opt := range opts {
		opt(s)
	}
	return s
}

func (s *Service) Authenticate(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
	if strings.TrimSpace(staffID) == "" {
		return StaffIdentity{}, ErrUnauthorized
	}

	identity, err := s.auth.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}

	if !identity.IsActive || identity.DeletedAt != nil {
		return StaffIdentity{}, ErrUnauthorized
	}
	if identity.SessionVersion > 0 && sessionVersion != identity.SessionVersion {
		return StaffIdentity{}, ErrUnauthorized
	}
	if identity.MustChangePassword {
		if platformauth.IsTempPasswordExpired(identity.MustChangePassword, identity.TempPasswordExpiresAt, s.now().UTC()) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, ErrPasswordChangeRequired
	}
	return identity, nil
}

func (s *Service) Create(ctx context.Context, input CreateInput) (Category, error) {
	contentType := strings.ToLower(strings.TrimSpace(input.ContentType))
	if !IsValidContentType(contentType) {
		return Category{}, ValidationError{Detail: "Content type must be article or event."}
	}

	name := strings.TrimSpace(input.Name)
	if name == "" {
		return Category{}, ValidationError{Detail: "Name is required."}
	}

	slugSource := name
	if input.Slug != nil {
		slugSource = *input.Slug
	}
	slug := NormalizeSlug(slugSource)
	if slug == "" {
		return Category{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
	}

	created, err := s.store.Create(ctx, Category{
		ContentType: contentType,
		Name:        name,
		Slug:        slug,
		Description: normalizeOptionalDescription(input.Description),
	})
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, created)
}

func (s *Service) GetByID(ctx context.Context, id string) (Category, error) {
	category, err := s.store.GetByID(ctx, strings.TrimSpace(id))
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, category)
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (Category, error) {
	current, err := s.store.GetByID(ctx, strings.TrimSpace(input.ID))
	if err != nil {
		return Category{}, err
	}

	if input.ContentType != nil {
		requested := strings.ToLower(strings.TrimSpace(*input.ContentType))
		if requested != current.ContentType {
			return Category{}, ValidationError{Detail: "Content type cannot be changed after creation."}
		}
	}

	nextName := current.Name
	if input.Name != nil {
		trimmed := strings.TrimSpace(*input.Name)
		if trimmed == "" {
			return Category{}, ValidationError{Detail: "Name is required."}
		}
		nextName = trimmed
	}

	nextSlug := current.Slug
	if input.Slug != nil {
		normalized := NormalizeSlug(*input.Slug)
		if normalized == "" {
			return Category{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
		}
		nextSlug = normalized
	}

	nextDesc := current.Description
	if input.HasDesc {
		nextDesc = normalizeOptionalDescription(input.Description)
	}

	updated, err := s.store.Update(ctx, Category{
		ID:          current.ID,
		ContentType: current.ContentType,
		Name:        nextName,
		Slug:        nextSlug,
		Description: nextDesc,
	})
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, updated)
}

func (s *Service) Delete(ctx context.Context, id string) error {
	trimmedID := strings.TrimSpace(id)
	category, err := s.store.GetByID(ctx, trimmedID)
	if err != nil {
		return err
	}

	count, err := s.usage.CountByCategoryID(ctx, category.ID)
	if err != nil {
		return fmt.Errorf("count category usage: %w", err)
	}
	if count > 0 {
		return ErrCategoryInUse
	}
	return s.store.Delete(ctx, category.ID)
}

func (s *Service) List(ctx context.Context, filter ListFilter) ([]Category, error) {
	contentType := strings.ToLower(strings.TrimSpace(filter.ContentType))
	if contentType != "" && !IsValidContentType(contentType) {
		return nil, ValidationError{Detail: "Content type filter must be article or event."}
	}

	status := strings.ToLower(strings.TrimSpace(filter.Status))
	if status == "" {
		status = StatusActive
	}
	if status != StatusActive && status != StatusArchived && status != StatusAll {
		return nil, ValidationError{Detail: "Status filter must be active, archived, or all."}
	}

	categories, err := s.store.List(ctx, ListFilter{
		ContentType: contentType,
		Status:      status,
		Search:      strings.TrimSpace(filter.Search),
	})
	if err != nil {
		return nil, err
	}

	out := make([]Category, 0, len(categories))
	for _, category := range categories {
		hydrated, err := s.withUsageCount(ctx, category)
		if err != nil {
			return nil, err
		}
		out = append(out, hydrated)
	}
	return out, nil
}

func (s *Service) GetByContentTypeAndSlug(ctx context.Context, contentType, slug string) (Category, error) {
	ct := strings.ToLower(strings.TrimSpace(contentType))
	if !IsValidContentType(ct) {
		return Category{}, ValidationError{Detail: "Content type must be article or event."}
	}
	normalizedSlug := NormalizeSlug(slug)
	if normalizedSlug == "" {
		return Category{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
	}
	category, err := s.store.GetByContentTypeAndSlug(ctx, ct, normalizedSlug)
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, category)
}

func (s *Service) Archive(ctx context.Context, id string) (Category, error) {
	archived, err := s.store.Archive(ctx, strings.TrimSpace(id))
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, archived)
}

func (s *Service) Restore(ctx context.Context, id string) (Category, error) {
	restored, err := s.store.Restore(ctx, strings.TrimSpace(id))
	if err != nil {
		return Category{}, err
	}
	return s.withUsageCount(ctx, restored)
}

func (s *Service) withUsageCount(ctx context.Context, category Category) (Category, error) {
	count, err := s.usage.CountByCategoryID(ctx, category.ID)
	if err != nil {
		return Category{}, fmt.Errorf("count category usage: %w", err)
	}
	category.UsageCount = count
	return category, nil
}

func normalizeOptionalDescription(desc *string) *string {
	if desc == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*desc)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
