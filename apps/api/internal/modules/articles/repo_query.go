package articles

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func (r *Repository) CountByCategoryID(ctx context.Context, categoryID string) (int64, error) {
	id, err := platformdb.ParseUUID(categoryID)
	if err != nil {
		return 0, fmt.Errorf("parse category id: %w", err)
	}
	return r.q.CountArticlesByCategoryID(ctx, id)
}

func (r *Repository) CountByCategoryIDs(ctx context.Context, categoryIDs []string) (map[string]int64, error) {
	out := make(map[string]int64, len(categoryIDs))
	pgIDs := make([]pgtype.UUID, 0, len(categoryIDs))
	for _, raw := range categoryIDs {
		id, err := platformdb.ParseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, id)
	}
	if len(pgIDs) == 0 {
		return out, nil
	}
	rows, err := r.q.CountArticlesByCategoryIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("count articles by category ids: %w", err)
	}
	for _, row := range rows {
		if row.CategoryID.Valid {
			out[platformdb.UUIDString(row.CategoryID)] = row.Count
		}
	}
	return out, nil
}

func (r *Repository) CountByTagID(ctx context.Context, tagID string) (int64, error) {
	id, err := platformdb.ParseUUID(tagID)
	if err != nil {
		return 0, fmt.Errorf("parse tag id: %w", err)
	}
	return r.q.CountArticlesByTagID(ctx, id)
}

func (r *Repository) CountByTagIDs(ctx context.Context, tagIDs []string) (map[string]int64, error) {
	out := make(map[string]int64, len(tagIDs))
	pgIDs := make([]pgtype.UUID, 0, len(tagIDs))
	for _, raw := range tagIDs {
		id, err := platformdb.ParseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, id)
	}
	if len(pgIDs) == 0 {
		return out, nil
	}
	rows, err := r.q.CountArticlesByTagIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("count articles by tag ids: %w", err)
	}
	for _, row := range rows {
		out[platformdb.UUIDString(row.TagID)] = row.Count
	}
	return out, nil
}

func (r *Repository) GetByID(ctx context.Context, id string) (Article, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Article{}, ErrNotFound
	}
	row, err := r.q.GetArticleByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Article{}, ErrNotFound
		}
		return Article{}, fmt.Errorf("get article by id: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Article{row})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (r *Repository) ListByIDs(ctx context.Context, ids []string) ([]Article, error) {
	pgIDs := make([]pgtype.UUID, 0, len(ids))
	for _, raw := range ids {
		id, err := platformdb.ParseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, id)
	}
	if len(pgIDs) == 0 {
		return []Article{}, nil
	}
	rows, err := r.q.ListArticlesByIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("list articles by ids: %w", err)
	}
	return r.hydrate(ctx, rows)
}

func (r *Repository) GetPublicBySlug(ctx context.Context, slug string) (Article, error) {
	row, err := r.q.GetPublicArticleBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Article{}, ErrNotFound
		}
		return Article{}, fmt.Errorf("get public article by slug: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Article{row})
	if err != nil {
		return Article{}, err
	}
	return items[0], nil
}

func (r *Repository) ListAdmin(ctx context.Context, filter AdminListFilter) ([]Article, int64, error) {
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	catID, err := platformdb.ToNullUUID(filter.CategoryID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse category id filter: %w", err)
	}
	total, err := r.q.CountAdminArticles(ctx, db.CountAdminArticlesParams{
		Archived:     filter.Archived,
		StatusFilter: filter.Status,
		CategoryID:   catID,
		Search:       search,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("count admin articles: %w", err)
	}
	offset := (filter.Page - 1) * filter.PageSize
	rows, err := r.q.ListAdminArticles(ctx, db.ListAdminArticlesParams{
		Archived:     filter.Archived,
		StatusFilter: filter.Status,
		CategoryID:   catID,
		Search:       search,
		LimitCount:   int32(filter.PageSize),
		OffsetCount:  int32(offset),
	})
	if err != nil {
		return nil, 0, fmt.Errorf("list admin articles: %w", err)
	}
	items, err := r.hydrate(ctx, rows)
	if err != nil {
		return nil, 0, err
	}
	return items, total, nil
}

func (r *Repository) ListPublic(ctx context.Context, filter PublicListFilter) ([]Article, int64, error) {
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	catID, err := platformdb.ToNullUUID(filter.CategoryID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse category id filter: %w", err)
	}
	tagID, err := platformdb.ToNullUUID(filter.TagID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse tag id filter: %w", err)
	}
	total, err := r.q.CountPublicArticles(ctx, db.CountPublicArticlesParams{
		CategoryID: catID,
		TagID:      tagID,
		Search:     search,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("count public articles: %w", err)
	}
	offset := (filter.Page - 1) * filter.PageSize
	rows, err := r.q.ListPublicArticles(ctx, db.ListPublicArticlesParams{
		CategoryID:  catID,
		TagID:       tagID,
		Search:      search,
		LimitCount:  int32(filter.PageSize),
		OffsetCount: int32(offset),
	})
	if err != nil {
		return nil, 0, fmt.Errorf("list public articles: %w", err)
	}
	items, err := r.hydrate(ctx, rows)
	if err != nil {
		return nil, 0, err
	}
	return items, total, nil
}

func (r *Repository) ListRelatedPublic(ctx context.Context, excludeID string, categoryID *string, limit int) ([]Article, error) {
	exID, err := platformdb.ParseUUID(excludeID)
	if err != nil {
		return nil, fmt.Errorf("parse exclude article id: %w", err)
	}
	catID, err := platformdb.ToNullUUID(categoryID)
	if err != nil {
		return nil, fmt.Errorf("parse category id: %w", err)
	}
	rows, err := r.q.ListRelatedPublicArticles(ctx, db.ListRelatedPublicArticlesParams{
		ExcludeID:  exID,
		CategoryID: catID,
		LimitCount: int32(limit),
	})
	if err != nil {
		return nil, fmt.Errorf("list related public articles: %w", err)
	}
	return r.hydrate(ctx, rows)
}

func (r *Repository) getAdjacentPublic(
	ctx context.Context,
	publishedAt time.Time,
	articleID string,
	label string,
	query func(context.Context, pgtype.Timestamptz, pgtype.UUID) (db.Article, error),
) (*Article, error) {
	id, err := platformdb.ParseUUID(articleID)
	if err != nil {
		return nil, fmt.Errorf("parse article id: %w", err)
	}
	row, err := query(ctx, pgtype.Timestamptz{Time: publishedAt.UTC(), Valid: true}, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("%s: %w", label, err)
	}
	items, err := r.hydrate(ctx, []db.Article{row})
	if err != nil {
		return nil, err
	}
	return &items[0], nil
}

func (r *Repository) GetPrevPublic(ctx context.Context, publishedAt time.Time, articleID string) (*Article, error) {
	return r.getAdjacentPublic(ctx, publishedAt, articleID, "get prev public article", func(ctx context.Context, ts pgtype.Timestamptz, id pgtype.UUID) (db.Article, error) {
		return r.q.GetPrevPublicArticle(ctx, db.GetPrevPublicArticleParams{
			PublishedAt: ts,
			ArticleID:   id,
		})
	})
}

func (r *Repository) GetNextPublic(ctx context.Context, publishedAt time.Time, articleID string) (*Article, error) {
	return r.getAdjacentPublic(ctx, publishedAt, articleID, "get next public article", func(ctx context.Context, ts pgtype.Timestamptz, id pgtype.UUID) (db.Article, error) {
		return r.q.GetNextPublicArticle(ctx, db.GetNextPublicArticleParams{
			PublishedAt: ts,
			ArticleID:   id,
		})
	})
}
