package taxonomy

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type Service struct {
	store Store
	auth  StaffAuthenticator
	usage UsageChecker
	now   func() time.Time
}

func NewService(store Store, auth StaffAuthenticator, usage UsageChecker) *Service {
	if usage == nil {
		usage = ZeroUsageChecker{}
	}
	return &Service{
		store: store,
		auth:  auth,
		usage: usage,
		now:   time.Now,
	}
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

func (s *Service) Create(ctx context.Context, input CreateInput) (Category, error) {
	contentType := strings.ToLower(strings.TrimSpace(input.ContentType))
	if !IsValidContentType(contentType) {
		return Category{}, ValidationError{Detail: "Content type must be article or event."}
	}

	name, err := normalizeRequiredName(input.Name)
	if err != nil {
		return Category{}, err
	}

	slugSource := name
	if input.Slug != nil {
		slugSource = *input.Slug
	}
	slug, err := normalizeRequiredSlug(slugSource)
	if err != nil {
		return Category{}, err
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
	patch, err := normalizeUpdatePatch(input.ID, input.Name, input.Slug, input.Description, input.HasDesc)
	if err != nil {
		return Category{}, err
	}
	if input.ContentType != nil {
		requested := strings.ToLower(strings.TrimSpace(*input.ContentType))
		patch.ContentType = &requested
	}

	updated, err := s.store.Update(ctx, patch)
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

	status, err := normalizeStatusFilter(filter.Status)
	if err != nil {
		return nil, err
	}

	categories, err := s.store.List(ctx, ListFilter{
		ContentType: contentType,
		Status:      status,
		Search:      strings.TrimSpace(filter.Search),
	})
	if err != nil {
		return nil, err
	}

	ids := make([]string, len(categories))
	for i, category := range categories {
		ids[i] = category.ID
	}
	counts, err := s.usage.CountByCategoryIDs(ctx, ids)
	if err != nil {
		return nil, err
	}

	out := make([]Category, len(categories))
	for i, category := range categories {
		category.UsageCount = counts[category.ID]
		out[i] = category
	}
	return out, nil
}

func (s *Service) GetByContentTypeAndSlug(ctx context.Context, contentType, slug string) (Category, error) {
	ct := strings.ToLower(strings.TrimSpace(contentType))
	if !IsValidContentType(ct) {
		return Category{}, ValidationError{Detail: "Content type must be article or event."}
	}
	normalizedSlug, err := normalizeRequiredSlug(slug)
	if err != nil {
		return Category{}, err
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

func normalizeRequiredName(raw string) (string, error) {
	name := strings.TrimSpace(raw)
	if name == "" {
		return "", ValidationError{Detail: "Name is required."}
	}
	return name, nil
}

func normalizeRequiredSlug(raw string) (string, error) {
	slug := NormalizeSlug(raw)
	if slug == "" {
		return "", ValidationError{Detail: "Slug must contain at least one letter or digit."}
	}
	return slug, nil
}

func normalizeStatusFilter(raw string) (string, error) {
	status := strings.ToLower(strings.TrimSpace(raw))
	if status == "" {
		status = StatusActive
	}
	if status != StatusActive && status != StatusArchived && status != StatusAll {
		return "", ValidationError{Detail: "Status filter must be active, archived, or all."}
	}
	return status, nil
}

func normalizeUpdatePatch(id string, name, slug, desc *string, hasDesc bool) (UpdateInput, error) {
	patch := UpdateInput{
		ID:      strings.TrimSpace(id),
		HasDesc: hasDesc,
	}
	if name != nil {
		trimmed, err := normalizeRequiredName(*name)
		if err != nil {
			return UpdateInput{}, err
		}
		patch.Name = &trimmed
	}
	if slug != nil {
		normalized, err := normalizeRequiredSlug(*slug)
		if err != nil {
			return UpdateInput{}, err
		}
		patch.Slug = &normalized
	}
	if hasDesc {
		patch.Description = normalizeOptionalDescription(desc)
	}
	return patch, nil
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
