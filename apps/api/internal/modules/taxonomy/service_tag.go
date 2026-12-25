package taxonomy

import (
	"context"
	"fmt"
	"strings"
)

func (s *Service) CreateTag(ctx context.Context, input CreateTagInput) (Tag, error) {
	name := strings.TrimSpace(input.Name)
	if name == "" {
		return Tag{}, ValidationError{Detail: "Name is required."}
	}

	slugSource := name
	if input.Slug != nil {
		slugSource = *input.Slug
	}
	slug := NormalizeSlug(slugSource)
	if slug == "" {
		return Tag{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
	}

	created, err := s.store.CreateTag(ctx, Tag{
		Name:        name,
		Slug:        slug,
		Description: normalizeOptionalDescription(input.Description),
	})
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, created)
}

func (s *Service) GetTagByID(ctx context.Context, id string) (Tag, error) {
	tag, err := s.store.GetTagByID(ctx, strings.TrimSpace(id))
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, tag)
}

func (s *Service) UpdateTag(ctx context.Context, input UpdateTagInput) (Tag, error) {
	current, err := s.store.GetTagByID(ctx, strings.TrimSpace(input.ID))
	if err != nil {
		return Tag{}, err
	}

	nextName := current.Name
	if input.Name != nil {
		trimmed := strings.TrimSpace(*input.Name)
		if trimmed == "" {
			return Tag{}, ValidationError{Detail: "Name is required."}
		}
		nextName = trimmed
	}

	nextSlug := current.Slug
	if input.Slug != nil {
		normalized := NormalizeSlug(*input.Slug)
		if normalized == "" {
			return Tag{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
		}
		nextSlug = normalized
	}

	nextDesc := current.Description
	if input.HasDesc {
		nextDesc = normalizeOptionalDescription(input.Description)
	}

	updated, err := s.store.UpdateTag(ctx, Tag{
		ID:          current.ID,
		Name:        nextName,
		Slug:        nextSlug,
		Description: nextDesc,
	})
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, updated)
}

func (s *Service) DeleteTag(ctx context.Context, id string) error {
	trimmedID := strings.TrimSpace(id)
	tag, err := s.store.GetTagByID(ctx, trimmedID)
	if err != nil {
		return err
	}

	count, err := s.usage.TagUsageCount(ctx, tag.ID)
	if err != nil {
		return fmt.Errorf("count tag usage: %w", err)
	}
	if count > 0 {
		return ErrTagInUse
	}
	return s.store.DeleteTag(ctx, tag.ID)
}

func (s *Service) ListTags(ctx context.Context, filter TagListFilter) ([]Tag, error) {
	status := strings.ToLower(strings.TrimSpace(filter.Status))
	if status == "" {
		status = StatusActive
	}
	if status != StatusActive && status != StatusArchived && status != StatusAll {
		return nil, ValidationError{Detail: "Status filter must be active, archived, or all."}
	}

	tags, err := s.store.ListTags(ctx, TagListFilter{
		Status: status,
		Search: strings.TrimSpace(filter.Search),
	})
	if err != nil {
		return nil, err
	}

	out := make([]Tag, 0, len(tags))
	for _, tag := range tags {
		hydrated, err := s.withTagUsageCount(ctx, tag)
		if err != nil {
			return nil, err
		}
		out = append(out, hydrated)
	}
	return out, nil
}

func (s *Service) GetTagBySlug(ctx context.Context, slug string) (Tag, error) {
	normalizedSlug := NormalizeSlug(slug)
	if normalizedSlug == "" {
		return Tag{}, ValidationError{Detail: "Slug must contain at least one letter or digit."}
	}
	tag, err := s.store.GetTagBySlug(ctx, normalizedSlug)
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, tag)
}

func (s *Service) ArchiveTag(ctx context.Context, id string) (Tag, error) {
	archived, err := s.store.ArchiveTag(ctx, strings.TrimSpace(id))
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, archived)
}

func (s *Service) RestoreTag(ctx context.Context, id string) (Tag, error) {
	restored, err := s.store.RestoreTag(ctx, strings.TrimSpace(id))
	if err != nil {
		return Tag{}, err
	}
	return s.withTagUsageCount(ctx, restored)
}

func (s *Service) withTagUsageCount(ctx context.Context, tag Tag) (Tag, error) {
	count, err := s.usage.TagUsageCount(ctx, tag.ID)
	if err != nil {
		return Tag{}, fmt.Errorf("count tag usage: %w", err)
	}
	tag.UsageCount = count
	return tag, nil
}
