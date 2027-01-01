package articles

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
	"gov-portal/api/internal/platform/taxonomyref"
)

type Repository struct {
	conn db.DBTX
	q    *db.Queries
}

func NewRepository(conn db.DBTX) *Repository {
	return &Repository{conn: conn, q: db.New(conn)}
}

type txBeginner interface {
	Begin(ctx context.Context) (pgx.Tx, error)
}

func (r *Repository) withTx(ctx context.Context, fn func(q *db.Queries) error) error {
	if b, ok := r.conn.(txBeginner); ok {
		tx, err := b.Begin(ctx)
		if err != nil {
			return fmt.Errorf("begin transaction: %w", err)
		}
		defer func() { _ = tx.Rollback(ctx) }()
		if err := fn(r.q.WithTx(tx)); err != nil {
			return err
		}
		if err := tx.Commit(ctx); err != nil {
			return fmt.Errorf("commit transaction: %w", err)
		}
		return nil
	}
	return fn(r.q)
}

func (r *Repository) replaceTags(ctx context.Context, q *db.Queries, articleID pgtype.UUID, tagIDs []string) error {
	if err := q.DeleteArticleTags(ctx, articleID); err != nil {
		return fmt.Errorf("clear article tags: %w", err)
	}
	for _, raw := range tagIDs {
		tagID, err := platformdb.ParseUUID(raw)
		if err != nil {
			return ValidationError{Detail: "One or more tag IDs are invalid."}
		}
		if err := q.AddArticleTag(ctx, db.AddArticleTagParams{
			ArticleID: articleID,
			TagID:     tagID,
		}); err != nil {
			return fmt.Errorf("add article tag: %w", err)
		}
	}
	return nil
}

func (r *Repository) hydrate(ctx context.Context, rows []db.Article) ([]Article, error) {
	if len(rows) == 0 {
		return []Article{}, nil
	}
	articleIDs := make([]pgtype.UUID, 0, len(rows))
	for _, row := range rows {
		articleIDs = append(articleIDs, row.ID)
	}

	tagMap := make(map[string][]string, len(rows))
	tagRows, err := r.q.ListArticleTagIDsByArticleIDs(ctx, articleIDs)
	if err != nil {
		return nil, fmt.Errorf("list article tag ids: %w", err)
	}
	for _, tr := range tagRows {
		artID := platformdb.UUIDString(tr.ArticleID)
		tagMap[artID] = append(tagMap[artID], platformdb.UUIDString(tr.TagID))
	}

	items := make([]Article, 0, len(rows))
	for _, row := range rows {
		idStr := platformdb.UUIDString(row.ID)
		blocks, err := ParseBlocksJSON(row.Blocks)
		if err != nil {
			return nil, fmt.Errorf("parse article blocks: %w", err)
		}
		art := Article{
			ID:             idStr,
			Title:          row.Title,
			Slug:           row.Slug,
			Excerpt:        platformdb.FromPgText(row.Excerpt),
			Body:           platformdb.FromPgText(row.Body),
			CoverImageUrl:  platformdb.FromPgText(row.CoverImageUrl),
			CoverImageAlt:  platformdb.FromPgText(row.CoverImageAlt),
			PublishingUnit: platformdb.FromPgText(row.PublishingUnit),
			Featured:       row.Featured,
			Blocks:         blocks,
			CategoryID:     platformdb.FromNullUUID(row.CategoryID),
			TagIDs:         tagMap[idStr],
			Tags:           []taxonomyref.Ref{},
			Status:         row.Status,
			PublishedAt:    platformdb.FromPgTimestamptz(row.PublishedAt),
			ArchivedAt:     platformdb.FromPgTimestamptz(row.ArchivedAt),
			CreatedBy:      platformdb.FromNullUUID(row.CreatedBy),
			UpdatedBy:      platformdb.FromNullUUID(row.UpdatedBy),
			CreatedAt:      row.CreatedAt.Time.UTC(),
			UpdatedAt:      row.UpdatedAt.Time.UTC(),
		}
		if art.TagIDs == nil {
			art.TagIDs = []string{}
		}
		items = append(items, art)
	}
	return items, nil
}

func mapPGError(err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" && pgErr.ConstraintName == "articles_slug_key" {
		return ErrSlugTaken
	}
	return err
}
