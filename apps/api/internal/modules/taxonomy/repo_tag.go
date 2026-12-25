package taxonomy

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func (r *Repository) CreateTag(ctx context.Context, tag Tag) (Tag, error) {
	id, err := platformdb.NewUUIDv7()
	if err != nil {
		return Tag{}, fmt.Errorf("generate tag id: %w", err)
	}

	var created Tag
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		row, err := q.CreateTag(ctx, gendb.CreateTagParams{
			ID:          id,
			Name:        tag.Name,
			Slug:        tag.Slug,
			Description: platformdb.ToPgText(tag.Description),
		})
		if err != nil {
			if platformdb.IsUniqueViolation(err) {
				return ErrTagSlugTaken
			}
			return fmt.Errorf("create tag: %w", err)
		}
		created = toTag(row)
		return nil
	})
	return created, err
}

func (r *Repository) GetTagByID(ctx context.Context, id string) (Tag, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Tag{}, ErrTagNotFound
	}
	row, err := r.queries.GetTagByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Tag{}, ErrTagNotFound
		}
		return Tag{}, fmt.Errorf("get tag by id: %w", err)
	}
	return toTag(row), nil
}

func (r *Repository) GetTagBySlug(ctx context.Context, slug string) (Tag, error) {
	row, err := r.queries.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Tag{}, ErrTagNotFound
		}
		return Tag{}, fmt.Errorf("get tag by slug: %w", err)
	}
	return toTag(row), nil
}

func (r *Repository) ListTagsByIDs(ctx context.Context, ids []string) ([]Tag, error) {
	if len(ids) == 0 {
		return []Tag{}, nil
	}
	pgIDs := make([]pgtype.UUID, 0, len(ids))
	for _, raw := range ids {
		pgID, err := platformdb.ParseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, pgID)
	}
	if len(pgIDs) == 0 {
		return []Tag{}, nil
	}
	rows, err := r.queries.ListTagsByIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("list tags by ids: %w", err)
	}
	items := make([]Tag, 0, len(rows))
	for _, row := range rows {
		items = append(items, toTag(row))
	}
	return items, nil
}

func (r *Repository) ListTags(ctx context.Context, filter TagListFilter) ([]Tag, error) {
	statusFilter := strings.ToLower(strings.TrimSpace(filter.Status))
	if statusFilter == "" {
		statusFilter = StatusActive
	}
	rows, err := r.queries.ListTags(ctx, gendb.ListTagsParams{
		StatusFilter: statusFilter,
		Search:       platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search)),
	})
	if err != nil {
		return nil, fmt.Errorf("list tags: %w", err)
	}

	items := make([]Tag, 0, len(rows))
	for _, row := range rows {
		items = append(items, toTag(row))
	}
	return items, nil
}

func (r *Repository) UpdateTag(ctx context.Context, input UpdateTagInput) (Tag, error) {
	pgID, err := platformdb.ParseUUID(input.ID)
	if err != nil {
		return Tag{}, ErrTagNotFound
	}

	params := gendb.UpdateTagParams{
		ID:             pgID,
		SetName:        input.Name != nil,
		SetSlug:        input.Slug != nil,
		SetDescription: input.HasDesc,
	}
	if input.Name != nil {
		params.Name = *input.Name
	}
	if input.Slug != nil {
		params.Slug = *input.Slug
	}
	if input.HasDesc {
		params.Description = platformdb.ToPgText(input.Description)
	}

	var updated Tag
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		row, err := q.UpdateTag(ctx, params)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrTagNotFound
			}
			if platformdb.IsUniqueViolation(err) {
				return ErrTagSlugTaken
			}
			return fmt.Errorf("update tag: %w", err)
		}
		updated = toTag(row)
		return nil
	})
	return updated, err
}

func (r *Repository) ArchiveTag(ctx context.Context, id string) (Tag, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Tag{}, ErrTagNotFound
	}
	row, err := r.queries.ArchiveTag(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Tag{}, ErrTagNotFound
		}
		return Tag{}, fmt.Errorf("archive tag: %w", err)
	}
	return toTag(row), nil
}

func (r *Repository) RestoreTag(ctx context.Context, id string) (Tag, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Tag{}, ErrTagNotFound
	}
	row, err := r.queries.RestoreTag(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Tag{}, ErrTagNotFound
		}
		return Tag{}, fmt.Errorf("restore tag: %w", err)
	}
	return toTag(row), nil
}

func (r *Repository) DeleteTag(ctx context.Context, id string) error {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return ErrTagNotFound
	}
	var affected int64
	err = r.withSavepoint(ctx, func(q *gendb.Queries) error {
		var delErr error
		affected, delErr = q.DeleteTag(ctx, pgID)
		if delErr != nil {
			if platformdb.IsForeignKeyViolation(delErr) {
				return ErrTagInUse
			}
			return fmt.Errorf("delete tag: %w", delErr)
		}
		return nil
	})
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrTagNotFound
	}
	return nil
}

func toTag(row gendb.Tag) Tag {
	var desc *string
	if row.Description.Valid {
		v := row.Description.String
		desc = &v
	}
	return Tag{
		ID:          row.ID.String(),
		Name:        row.Name,
		Slug:        row.Slug,
		Description: desc,
		ArchivedAt:  platformdb.FromPgTimestamptz(row.ArchivedAt),
		CreatedAt:   row.CreatedAt.Time.UTC(),
		UpdatedAt:   row.UpdatedAt.Time.UTC(),
	}
}
