package articles

import (
	"context"
	"errors"
	"slices"
	"strings"

	"gov-portal/api/internal/platform/richtext"
)

func sanitizeArticleBody(raw *string) (*string, error) {
	cleaned, err := richtext.Sanitize(raw)
	if err != nil {
		if errors.Is(err, richtext.ErrTooLarge) {
			return nil, ValidationError{Detail: "body must not exceed 256 KB."}
		}
		return nil, err
	}
	return cleaned, nil
}

func (s *Service) Create(ctx context.Context, input CreateInput) (Article, error) {
	title := strings.TrimSpace(input.Title)
	if title == "" {
		return Article{}, ValidationError{Detail: "title is required."}
	}

	rawSlug := title
	if input.Slug != nil && strings.TrimSpace(*input.Slug) != "" {
		rawSlug = *input.Slug
	}
	slug := NormalizeSlug(rawSlug)
	if slug == "" {
		return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
	}

	status := StatusDraft
	if input.Status != nil && strings.TrimSpace(*input.Status) != "" {
		status = strings.TrimSpace(*input.Status)
	}
	if !IsValidStatus(status) {
		return Article{}, ValidationError{Detail: "status must be draft or published."}
	}

	body, err := sanitizeArticleBody(input.Body)
	if err != nil {
		return Article{}, err
	}

	featured := false
	if input.Featured != nil {
		featured = *input.Featured
	}
	blocks := input.Blocks
	if blocks == nil {
		blocks = []Block{}
	}

	art := Article{
		Title:          title,
		Slug:           slug,
		Excerpt:        trimOptionalString(input.Excerpt),
		Body:           body,
		CoverImageUrl:  trimOptionalString(input.CoverImageUrl),
		CoverImageAlt:  trimOptionalString(input.CoverImageAlt),
		PublishingUnit: trimOptionalString(input.PublishingUnit),
		Featured:       featured,
		Blocks:         blocks,
		CategoryID:     trimOptionalString(input.CategoryID),
		Status:         status,
		CreatedBy:      trimOptionalString(&input.ActorID),
		UpdatedBy:      trimOptionalString(&input.ActorID),
	}

	if err := validatePublishRequirements(art); err != nil {
		return Article{}, err
	}

	if status == StatusPublished {
		now := s.now()
		art.PublishedAt = &now
	}

	if err := s.validateCategory(ctx, art.CategoryID, nil); err != nil {
		return Article{}, err
	}
	tagIDs := dedupeStrings(input.TagIDs)
	if err := s.validateTags(ctx, tagIDs, nil); err != nil {
		return Article{}, err
	}

	created, err := s.store.Create(ctx, art, tagIDs)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, created)
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (Article, error) {
	existing, err := s.store.GetByID(ctx, input.ID)
	if err != nil {
		return Article{}, err
	}
	prevCategoryID := existing.CategoryID
	prevTagIDs := slices.Clone(existing.TagIDs)
	prevStatus := existing.Status

	art := existing
	patch := UpdatePatch{
		ID:        input.ID,
		UpdatedBy: trimOptionalString(&input.ActorID),
	}
	if input.Title.Set {
		trimmed := trimOptionalString(input.Title.Value)
		if trimmed == nil {
			return Article{}, ValidationError{Detail: "title is required."}
		}
		art.Title = *trimmed
		patch.Title = OptionalString{Set: true, Value: trimmed}
	}
	if input.Slug.Set {
		trimmed := trimOptionalString(input.Slug.Value)
		if trimmed == nil {
			return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		slug := NormalizeSlug(*trimmed)
		if slug == "" {
			return Article{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		art.Slug = slug
		patch.Slug = OptionalString{Set: true, Value: &slug}
	}
	if input.Excerpt.Set {
		v := trimOptionalString(input.Excerpt.Value)
		art.Excerpt = v
		patch.Excerpt = OptionalString{Set: true, Value: v}
	}
	if input.Body.Set {
		v, err := sanitizeArticleBody(input.Body.Value)
		if err != nil {
			return Article{}, err
		}
		art.Body = v
		patch.Body = OptionalString{Set: true, Value: v}
	}
	if input.CoverImageUrl.Set {
		v := trimOptionalString(input.CoverImageUrl.Value)
		art.CoverImageUrl = v
		patch.CoverImageUrl = OptionalString{Set: true, Value: v}
	}
	if input.CoverImageAlt.Set {
		v := trimOptionalString(input.CoverImageAlt.Value)
		art.CoverImageAlt = v
		patch.CoverImageAlt = OptionalString{Set: true, Value: v}
	}
	if input.PublishingUnit.Set {
		v := trimOptionalString(input.PublishingUnit.Value)
		art.PublishingUnit = v
		patch.PublishingUnit = OptionalString{Set: true, Value: v}
	}
	if input.Featured != nil {
		art.Featured = *input.Featured
		patch.Featured = input.Featured
	}
	if input.BlocksSet {
		blocks := input.Blocks
		if blocks == nil {
			blocks = []Block{}
		}
		art.Blocks = blocks
		patch.BlocksSet = true
		patch.Blocks = blocks
	}
	if input.CategoryID.Set {
		v := trimOptionalString(input.CategoryID.Value)
		art.CategoryID = v
		patch.CategoryID = OptionalString{Set: true, Value: v}
	}
	if input.Status != nil {
		if !IsValidStatus(*input.Status) {
			return Article{}, ValidationError{Detail: "status must be draft or published."}
		}
		if *input.Status != prevStatus && existing.ArchivedAt != nil {
			return Article{}, ValidationError{Detail: "Archived articles must be restored before changing status."}
		}
		art.Status = *input.Status
		patch.Status = input.Status
	}

	if err := validatePublishRequirements(art); err != nil {
		return Article{}, err
	}

	if art.Status == StatusPublished && art.PublishedAt == nil {
		now := s.now()
		art.PublishedAt = &now
		patch.PublishedAt = OptionalTime{Set: true, Value: &now}
	}

	if input.CategoryID.Set {
		if err := s.validateCategory(ctx, art.CategoryID, prevCategoryID); err != nil {
			return Article{}, err
		}
	}
	var tagIDs []string
	if input.TagIDsSet {
		tagIDs = dedupeStrings(input.TagIDs)
		if err := s.validateTags(ctx, tagIDs, prevTagIDs); err != nil {
			return Article{}, err
		}
	}

	updated, err := s.store.Update(ctx, patch, input.TagIDsSet, tagIDs)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, updated)
}

func (s *Service) Archive(ctx context.Context, id string, actorID string) (Article, error) {
	art, err := s.store.Archive(ctx, id, actorID)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}

func (s *Service) Restore(ctx context.Context, id string, actorID string) (Article, error) {
	art, err := s.store.Restore(ctx, id, actorID)
	if err != nil {
		return Article{}, err
	}
	return s.hydrateOne(ctx, art)
}
