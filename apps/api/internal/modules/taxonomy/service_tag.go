package taxonomy

import (
	"context"
	"fmt"
	"strings"
)

func (s *Service) CreateTag(ctx context.Context, input CreateTagInput) (Tag, error) {
	name, err := normalizeRequiredName(input.Name)
	if err != nil {
		return Tag{}, err
	}

	slugSource := name
	if input.Slug != nil {
		slugSource = *input.Slug
	}
	slug, err := normalizeRequiredSlug(slugSource)
	if err != nil {
		return Tag{}, err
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
	patch, err := normalizeUpdatePatch(input.ID, input.Name, input.Slug, input.Description, input.HasDesc)
	if err != nil {
		return Tag{}, err
	}

	updated, err := s.store.UpdateTag(ctx, UpdateTagInput{
		ID:          patch.ID,
		Name:        patch.Name,
		Slug:        patch.Slug,
		Description: patch.Description,
		HasDesc:     patch.HasDesc,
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

	count, err := s.usage.CountByTagID(ctx, tag.ID)
	if err != nil {
		return fmt.Errorf("count tag usage: %w", err)
	}
	if count > 0 {
		return ErrTagInUse
	}
	return s.store.DeleteTag(ctx, tag.ID)
}

func (s *Service) ListTags(ctx context.Context, filter TagListFilter) ([]Tag, error) {
	status, err := normalizeStatusFilter(filter.Status)
	if err != nil {
		return nil, err
	}

	tags, err := s.store.ListTags(ctx, TagListFilter{
		Status: status,
		Search: strings.TrimSpace(filter.Search),
	})
	if err != nil {
		return nil, err
	}

	ids := make([]string, len(tags))
	for i, tag := range tags {
		ids[i] = tag.ID
	}
	counts, err := s.usage.CountByTagIDs(ctx, ids)
	if err != nil {
		return nil, err
	}

	out := make([]Tag, len(tags))
	for i, tag := range tags {
		tag.UsageCount = counts[tag.ID]
		out[i] = tag
	}
	return out, nil
}

func (s *Service) GetTagBySlug(ctx context.Context, slug string) (Tag, error) {
	normalizedSlug, err := normalizeRequiredSlug(slug)
	if err != nil {
		return Tag{}, err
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
	count, err := s.usage.CountByTagID(ctx, tag.ID)
	if err != nil {
		return Tag{}, fmt.Errorf("count tag usage: %w", err)
	}
	tag.UsageCount = count
	return tag, nil
}
