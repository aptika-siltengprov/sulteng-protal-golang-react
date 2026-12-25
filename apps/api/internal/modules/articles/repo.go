package articles

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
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
	var created db.Article
	err = r.withTx(ctx, func(q *db.Queries) error {
		var createErr error
		created, createErr = q.CreateArticle(ctx, db.CreateArticleParams{
			ID:            id,
			Title:         article.Title,
			Slug:          article.Slug,
			Excerpt:       platformdb.ToPgText(article.Excerpt),
			Body:          platformdb.ToPgText(article.Body),
			CoverImageUrl: platformdb.ToPgText(article.CoverImageUrl),
			CategoryID:    catID,
			Status:        article.Status,
			PublishedAt:   platformdb.ToNullTimestamptz(article.PublishedAt),
			CreatedBy:     createdBy,
			UpdatedBy:     updatedBy,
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
		ID:               pgID,
		SetTitle:         patch.Title.Set && patch.Title.Value != nil,
		SetSlug:          patch.Slug.Set && patch.Slug.Value != nil,
		SetExcerpt:       patch.Excerpt.Set,
		Excerpt:          platformdb.ToPgText(patch.Excerpt.Value),
		SetBody:          patch.Body.Set,
		Body:             platformdb.ToPgText(patch.Body.Value),
		SetCoverImageUrl: patch.CoverImageUrl.Set,
		CoverImageUrl:    platformdb.ToPgText(patch.CoverImageUrl.Value),
		SetCategoryID:    patch.CategoryID.Set,
		CategoryID:       catID,
		SetStatus:        patch.Status != nil,
		SetPublishedAt:   patch.PublishedAt.Set,
		PublishedAt:      platformdb.ToNullTimestamptz(patch.PublishedAt.Value),
		UpdatedBy:        updatedBy,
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
		art := Article{
			ID:            idStr,
			Title:         row.Title,
			Slug:          row.Slug,
			Excerpt:       platformdb.FromPgText(row.Excerpt),
			Body:          platformdb.FromPgText(row.Body),
			CoverImageUrl: platformdb.FromPgText(row.CoverImageUrl),
			CategoryID:    platformdb.FromNullUUID(row.CategoryID),
			TagIDs:        tagMap[idStr],
			Tags:          []TaxonomyRef{},
			Status:        row.Status,
			PublishedAt:   platformdb.FromPgTimestamptz(row.PublishedAt),
			ArchivedAt:    platformdb.FromPgTimestamptz(row.ArchivedAt),
			CreatedBy:     platformdb.FromNullUUID(row.CreatedBy),
			UpdatedBy:     platformdb.FromNullUUID(row.UpdatedBy),
			CreatedAt:     row.CreatedAt.Time.UTC(),
			UpdatedAt:     row.UpdatedAt.Time.UTC(),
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
