package articles

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func marshalBlocksJSON(blocks []Block) ([]byte, error) {
	if blocks == nil {
		return []byte("[]"), nil
	}
	raw, err := json.Marshal(blocks)
	if err != nil {
		return nil, fmt.Errorf("marshal article blocks: %w", err)
	}
	return raw, nil
}

func (r *Repository) Create(ctx context.Context, article Article, tagIDs []string) (Article, error) {
	id, err := platformdb.NewUUIDv7()
	if err != nil {
		return Article{}, fmt.Errorf("generate article uuid: %w", err)
	}
	catID, err := platformdb.ToNullUUID(article.CategoryID)
	if err != nil {
		return Article{}, fmt.Errorf("parse category id: %w", err)
	}
	createdBy, err := platformdb.ToNullUUID(article.CreatedBy)
	if err != nil {
		return Article{}, fmt.Errorf("parse created_by id: %w", err)
	}
	updatedBy, err := platformdb.ToNullUUID(article.UpdatedBy)
	if err != nil {
		return Article{}, fmt.Errorf("parse updated_by id: %w", err)
	}
	blocksJSON, err := marshalBlocksJSON(article.Blocks)
	if err != nil {
		return Article{}, err
	}
	var created db.Article
	err = r.withTx(ctx, func(q *db.Queries) error {
		var createErr error
		created, createErr = q.CreateArticle(ctx, db.CreateArticleParams{
			ID:             id,
			Title:          article.Title,
			Slug:           article.Slug,
			Excerpt:        platformdb.ToPgText(article.Excerpt),
			Body:           platformdb.ToPgText(article.Body),
			CoverImageUrl:  platformdb.ToPgText(article.CoverImageUrl),
			CoverImageAlt:  platformdb.ToPgText(article.CoverImageAlt),
			PublishingUnit: platformdb.ToPgText(article.PublishingUnit),
			Featured:       article.Featured,
			Blocks:         blocksJSON,
			CategoryID:     catID,
			Status:         article.Status,
			PublishedAt:    platformdb.ToNullTimestamptz(article.PublishedAt),
			CreatedBy:      createdBy,
			UpdatedBy:      updatedBy,
		})
		if createErr != nil {
			return mapPGError(createErr)
		}
		return r.replaceTags(ctx, q, created.ID, tagIDs)
	})
	if err != nil {
		return Article{}, err
	}
	items, err := r.hydrate(ctx, []db.Article{created})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (r *Repository) Update(ctx context.Context, patch UpdatePatch, replaceTags bool, tagIDs []string) (Article, error) {
	pgID, err := platformdb.ParseUUID(patch.ID)
	if err != nil {
		return Article{}, ErrNotFound
	}
	catID, err := platformdb.ToNullUUID(patch.CategoryID.Value)
	if err != nil {
		return Article{}, fmt.Errorf("parse category id: %w", err)
	}
	updatedBy, err := platformdb.ToNullUUID(patch.UpdatedBy)
	if err != nil {
		return Article{}, fmt.Errorf("parse updated_by id: %w", err)
	}
	params := db.UpdateArticleParams{
		ID:                pgID,
		SetTitle:          patch.Title.Set && patch.Title.Value != nil,
		SetSlug:           patch.Slug.Set && patch.Slug.Value != nil,
		SetExcerpt:        patch.Excerpt.Set,
		Excerpt:           platformdb.ToPgText(patch.Excerpt.Value),
		SetBody:           patch.Body.Set,
		Body:              platformdb.ToPgText(patch.Body.Value),
		SetCoverImageUrl:  patch.CoverImageUrl.Set,
		CoverImageUrl:     platformdb.ToPgText(patch.CoverImageUrl.Value),
		SetCoverImageAlt:  patch.CoverImageAlt.Set,
		CoverImageAlt:     platformdb.ToPgText(patch.CoverImageAlt.Value),
		SetPublishingUnit: patch.PublishingUnit.Set,
		PublishingUnit:    platformdb.ToPgText(patch.PublishingUnit.Value),
		SetFeatured:       patch.Featured != nil,
		SetBlocks:         patch.BlocksSet,
		SetCategoryID:     patch.CategoryID.Set,
		CategoryID:        catID,
		SetStatus:         patch.Status != nil,
		SetPublishedAt:    patch.PublishedAt.Set,
		PublishedAt:       platformdb.ToNullTimestamptz(patch.PublishedAt.Value),
		UpdatedBy:         updatedBy,
	}
	if params.SetFeatured {
		params.Featured = *patch.Featured
	}
	if params.SetBlocks {
		blocksJSON, err := marshalBlocksJSON(patch.Blocks)
		if err != nil {
			return Article{}, err
		}
		params.Blocks = blocksJSON
	} else {
		params.Blocks = []byte("[]")
	}
	if params.SetTitle {
		params.Title = *patch.Title.Value
	}
	if params.SetSlug {
		params.Slug = *patch.Slug.Value
	}
	if params.SetStatus {
		params.Status = *patch.Status
	}

	var updated db.Article
	err = r.withTx(ctx, func(q *db.Queries) error {
		var updateErr error
		updated, updateErr = q.UpdateArticle(ctx, params)
		if updateErr != nil {
			if errors.Is(updateErr, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return mapPGError(updateErr)
		}
		if replaceTags {
			if err := r.replaceTags(ctx, q, updated.ID, tagIDs); err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		return Article{}, err
	}
	items, err := r.hydrate(ctx, []db.Article{updated})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (r *Repository) Archive(ctx context.Context, id string, actorID string) (Article, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Article{}, ErrNotFound
	}
	actor, err := platformdb.ToNullUUID(&actorID)
	if err != nil {
		return Article{}, fmt.Errorf("parse actor id: %w", err)
	}
	row, err := r.q.ArchiveArticle(ctx, db.ArchiveArticleParams{
		ID:        pgID,
		UpdatedBy: actor,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Article{}, ErrNotFound
		}
		return Article{}, fmt.Errorf("archive article: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Article{row})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (r *Repository) Restore(ctx context.Context, id string, actorID string) (Article, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Article{}, ErrNotFound
	}
	actor, err := platformdb.ToNullUUID(&actorID)
	if err != nil {
		return Article{}, fmt.Errorf("parse actor id: %w", err)
	}
	row, err := r.q.RestoreArticle(ctx, db.RestoreArticleParams{
		ID:        pgID,
		UpdatedBy: actor,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Article{}, ErrNotFound
		}
		return Article{}, fmt.Errorf("restore article: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Article{row})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}
