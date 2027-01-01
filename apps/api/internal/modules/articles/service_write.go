package articles

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"

	"gov-portal/api/internal/platform/richtext"
)

func sanitizeBlockRichText(raw string, field string) (string, error) {
	cleaned, err := richtext.Sanitize(&raw)
	if err != nil {
		if errors.Is(err, richtext.ErrTooLarge) {
			return "", ValidationError{Detail: fmt.Sprintf("%s must not exceed 256 KB.", field)}
		}
		return "", err
	}
	if cleaned == nil {
		return "", nil
	}
	return *cleaned, nil
}

func sanitizeArticleBlocks(blocks []Block) ([]Block, error) {
	if len(blocks) == 0 {
		return []Block{}, nil
	}
	out := make([]Block, len(blocks))
	copy(out, blocks)
	for i, b := range out {
		switch b.Type {
		case BlockTypeText:
			if b.Text == nil {
				continue
			}
			cleaned, err := sanitizeBlockRichText(b.Text.Content, fmt.Sprintf("blocks[%d].content", i))
			if err != nil {
				return nil, err
			}
			textCopy := *b.Text
			textCopy.Content = cleaned
			out[i].Text = &textCopy
		case BlockTypeQuote:
			if b.Quote == nil {
				continue
			}
			cleaned, err := sanitizeBlockRichText(b.Quote.Quote, fmt.Sprintf("blocks[%d].quote", i))
			if err != nil {
				return nil, err
			}
			quoteCopy := *b.Quote
			quoteCopy.Quote = cleaned
			out[i].Quote = &quoteCopy
		case BlockTypeCallout:
			if b.Callout == nil {
				continue
			}
			cleaned, err := sanitizeBlockRichText(b.Callout.Body, fmt.Sprintf("blocks[%d].body", i))
			if err != nil {
				return nil, err
			}
			calloutCopy := *b.Callout
			calloutCopy.Body = cleaned
			out[i].Callout = &calloutCopy
		case BlockTypeVideo:
			if b.Video == nil || b.Video.Transcript == "" {
				continue
			}
			cleaned, err := sanitizeBlockRichText(b.Video.Transcript, fmt.Sprintf("blocks[%d].transcript", i))
			if err != nil {
				return nil, err
			}
			videoCopy := *b.Video
			videoCopy.Transcript = cleaned
			out[i].Video = &videoCopy
		}
	}
	return out, nil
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

	featured := false
	if input.Featured != nil {
		featured = *input.Featured
	}
	blocks, err := sanitizeArticleBlocks(input.Blocks)
	if err != nil {
		return Article{}, err
	}

	art := Article{
		Title:          title,
		Slug:           slug,
		Excerpt:        trimOptionalString(input.Excerpt),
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

	if err := validateArticleForSave(art); err != nil {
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
		blocks, err := sanitizeArticleBlocks(input.Blocks)
		if err != nil {
			return Article{}, err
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

	if err := validateArticleForSave(art); err != nil {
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
