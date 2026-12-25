package taxonomy

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
)

type Repository struct {
	dbtx    gendb.DBTX
	queries *gendb.Queries
}

func NewRepository(dbtx gendb.DBTX) *Repository {
	return &Repository{dbtx: dbtx, queries: gendb.New(dbtx)}
}

// Wrap in a savepoint only when the caller already passed a pgx.Tx so a
// constraint violation (e.g. 23505) does not abort the outer transaction.
func (r *Repository) withSavepoint(ctx context.Context, fn func(q *gendb.Queries) error) error {
	if tx, ok := r.dbtx.(pgx.Tx); ok {
		sp, err := tx.Begin(ctx)
		if err != nil {
			return fmt.Errorf("begin savepoint: %w", err)
		}
		defer func() { _ = sp.Rollback(ctx) }()
		if err := fn(r.queries.WithTx(sp)); err != nil {
			return err
		}
		if err := sp.Commit(ctx); err != nil {
			return fmt.Errorf("release savepoint: %w", err)
		}
		return nil
	}
	return fn(r.queries)
}

func (r *Repository) Create(ctx context.Context, category Category) (Category, error) {
	id, err := newUUIDv4()
	if err != nil {
		return Category{}, fmt.Errorf("generate category id: %w", err)
	}

	var created Category
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		row, err := q.CreateCategory(ctx, gendb.CreateCategoryParams{
			ID:          id,
			ContentType: category.ContentType,
			Name:        category.Name,
			Slug:        category.Slug,
			Description: toPgText(category.Description),
		})
		if err != nil {
			if isUniqueViolation(err) {
				return ErrSlugTaken
			}
			return fmt.Errorf("create category: %w", err)
		}
		created = toCategory(row)
		return nil
	})
	return created, err
}

func (r *Repository) GetByID(ctx context.Context, id string) (Category, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return Category{}, ErrNotFound
	}
	row, err := r.queries.GetCategoryByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Category{}, ErrNotFound
		}
		return Category{}, fmt.Errorf("get category by id: %w", err)
	}
	return toCategory(row), nil
}

func (r *Repository) GetByContentTypeAndSlug(ctx context.Context, contentType, slug string) (Category, error) {
	row, err := r.queries.GetCategoryByContentTypeAndSlug(ctx, gendb.GetCategoryByContentTypeAndSlugParams{
		ContentType: contentType,
		Slug:        slug,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Category{}, ErrNotFound
		}
		return Category{}, fmt.Errorf("get category by content type and slug: %w", err)
	}
	return toCategory(row), nil
}

func (r *Repository) ListByIDs(ctx context.Context, ids []string) ([]Category, error) {
	if len(ids) == 0 {
		return []Category{}, nil
	}
	pgIDs := make([]pgtype.UUID, 0, len(ids))
	for _, raw := range ids {
		pgID, err := parseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, pgID)
	}
	if len(pgIDs) == 0 {
		return []Category{}, nil
	}
	rows, err := r.queries.ListCategoriesByIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("list categories by ids: %w", err)
	}
	items := make([]Category, 0, len(rows))
	for _, row := range rows {
		items = append(items, toCategory(row))
	}
	return items, nil
}

func (r *Repository) List(ctx context.Context, filter ListFilter) ([]Category, error) {
	statusFilter := strings.ToLower(strings.TrimSpace(filter.Status))
	if statusFilter == "" {
		statusFilter = StatusActive
	}
	rows, err := r.queries.ListCategories(ctx, gendb.ListCategoriesParams{
		ContentType:  strings.ToLower(strings.TrimSpace(filter.ContentType)),
		StatusFilter: statusFilter,
		Search:       escapeLikePattern(strings.TrimSpace(filter.Search)),
	})
	if err != nil {
		return nil, fmt.Errorf("list categories: %w", err)
	}

	items := make([]Category, 0, len(rows))
	for _, row := range rows {
		items = append(items, toCategory(row))
	}
	return items, nil
}

func (r *Repository) Update(ctx context.Context, input UpdateInput) (Category, error) {
	pgID, err := parseUUID(input.ID)
	if err != nil {
		return Category{}, ErrNotFound
	}

	params := gendb.UpdateCategoryParams{
		ID:             pgID,
		SetName:        input.Name != nil,
		SetSlug:        input.Slug != nil,
		SetDescription: input.HasDesc,
		HasContentType: input.ContentType != nil,
	}
	if input.Name != nil {
		params.Name = *input.Name
	}
	if input.Slug != nil {
		params.Slug = *input.Slug
	}
	if input.HasDesc {
		params.Description = toPgText(input.Description)
	}
	if input.ContentType != nil {
		params.ContentType = *input.ContentType
	}

	var updated Category
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		row, err := q.UpdateCategory(ctx, params)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				if input.ContentType != nil {
					if _, lookupErr := q.GetCategoryByID(ctx, pgID); lookupErr == nil {
						return ValidationError{Detail: "Content type cannot be changed after creation."}
					} else if !errors.Is(lookupErr, pgx.ErrNoRows) {
						return fmt.Errorf("get category by id: %w", lookupErr)
					}
				}
				return ErrNotFound
			}
			if isUniqueViolation(err) {
				return ErrSlugTaken
			}
			return fmt.Errorf("update category: %w", err)
		}
		updated = toCategory(row)
		return nil
	})
	return updated, err
}

func (r *Repository) Archive(ctx context.Context, id string) (Category, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return Category{}, ErrNotFound
	}
	row, err := r.queries.ArchiveCategory(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Category{}, ErrNotFound
		}
		return Category{}, fmt.Errorf("archive category: %w", err)
	}
	return toCategory(row), nil
}

func (r *Repository) Restore(ctx context.Context, id string) (Category, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return Category{}, ErrNotFound
	}
	row, err := r.queries.RestoreCategory(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Category{}, ErrNotFound
		}
		return Category{}, fmt.Errorf("restore category: %w", err)
	}
	return toCategory(row), nil
}

func (r *Repository) Delete(ctx context.Context, id string) error {
	pgID, err := parseUUID(id)
	if err != nil {
		return ErrNotFound
	}
	var affected int64
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		var delErr error
		affected, delErr = q.DeleteCategory(ctx, pgID)
		if delErr != nil {
			if isForeignKeyViolation(delErr) {
				return ErrCategoryInUse
			}
			return fmt.Errorf("delete category: %w", delErr)
		}
		return nil
	})
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

func toCategory(row gendb.Category) Category {
	var desc *string
	if row.Description.Valid {
		v := row.Description.String
		desc = &v
	}
	return Category{
		ID:          row.ID.String(),
		ContentType: row.ContentType,
		Name:        row.Name,
		Slug:        row.Slug,
		Description: desc,
		ArchivedAt:  fromPgTimestamptz(row.ArchivedAt),
		CreatedAt:   row.CreatedAt.Time.UTC(),
		UpdatedAt:   row.UpdatedAt.Time.UTC(),
	}
}

func isUniqueViolation(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23505"
}

func isForeignKeyViolation(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23503"
}

func parseUUID(id string) (pgtype.UUID, error) {
	var pgID pgtype.UUID
	if err := pgID.Scan(id); err != nil {
		return pgtype.UUID{}, err
	}
	return pgID, nil
}

func toPgText(v *string) pgtype.Text {
	if v == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *v, Valid: true}
}

func fromPgTimestamptz(v pgtype.Timestamptz) *time.Time {
	if !v.Valid {
		return nil
	}
	t := v.Time.UTC()
	return &t
}

func newUUIDv4() (pgtype.UUID, error) {
	var b [16]byte
	if _, err := rand.Read(b[:]); err != nil {
		return pgtype.UUID{}, err
	}
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return pgtype.UUID{Bytes: b, Valid: true}, nil
}

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

func escapeLikePattern(s string) string {
	return likeEscaper.Replace(s)
}
