package events

import (
	"context"
	"errors"
	"fmt"
	"strings"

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
	return r.q.CountEventsByCategoryID(ctx, id)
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
	rows, err := r.q.CountEventsByCategoryIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("count events by category ids: %w", err)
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
	return r.q.CountEventsByTagID(ctx, id)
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
	rows, err := r.q.CountEventsByTagIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("count events by tag ids: %w", err)
	}
	for _, row := range rows {
		out[platformdb.UUIDString(row.TagID)] = row.Count
	}
	return out, nil
}

func (r *Repository) GetByID(ctx context.Context, id string) (Event, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	row, err := r.q.GetEventByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, fmt.Errorf("get event by id: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) GetBySlug(ctx context.Context, slug string) (Event, error) {
	row, err := r.q.GetEventBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, fmt.Errorf("get event by slug: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) GetPublicBySlug(ctx context.Context, slug string) (Event, error) {
	row, err := r.q.GetPublicEventBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, fmt.Errorf("get public event by slug: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) ListPublicByIDs(ctx context.Context, ids []string) ([]Event, error) {
	pgIDs := make([]pgtype.UUID, 0, len(ids))
	for _, raw := range ids {
		id, err := platformdb.ParseUUID(raw)
		if err != nil {
			continue
		}
		pgIDs = append(pgIDs, id)
	}
	if len(pgIDs) == 0 {
		return []Event{}, nil
	}
	rows, err := r.q.ListPublicEventsByIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("list public events by ids: %w", err)
	}
	return r.hydrate(ctx, rows)
}

func (r *Repository) ListAdmin(ctx context.Context, filter AdminListFilter) ([]Event, int64, error) {
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	catID, err := platformdb.ToNullUUID(filter.CategoryID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse category id filter: %w", err)
	}
	total, err := r.q.CountAdminEvents(ctx, db.CountAdminEventsParams{
		Archived:       filter.Archived,
		StatusFilter:   filter.Status,
		CategoryID:     catID,
		AttendanceMode: filter.AttendanceMode,
		Search:         search,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("count admin events: %w", err)
	}
	offset := (filter.Page - 1) * filter.PageSize
	rows, err := r.q.ListAdminEvents(ctx, db.ListAdminEventsParams{
		Archived:       filter.Archived,
		StatusFilter:   filter.Status,
		CategoryID:     catID,
		AttendanceMode: filter.AttendanceMode,
		Search:         search,
		LimitCount:     int32(filter.PageSize),
		OffsetCount:    int32(offset),
	})
	if err != nil {
		return nil, 0, fmt.Errorf("list admin events: %w", err)
	}
	items, err := r.hydrate(ctx, rows)
	if err != nil {
		return nil, 0, err
	}
	return items, total, nil
}

func (r *Repository) ListPublic(ctx context.Context, filter PublicListFilter) ([]Event, int64, error) {
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	catID, err := platformdb.ToNullUUID(filter.CategoryID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse category id filter: %w", err)
	}
	tagID, err := platformdb.ToNullUUID(filter.TagID)
	if err != nil {
		return nil, 0, fmt.Errorf("parse tag id filter: %w", err)
	}
	total, err := r.q.CountPublicEvents(ctx, db.CountPublicEventsParams{
		CategoryID:     catID,
		TagID:          tagID,
		AttendanceMode: filter.AttendanceMode,
		Timeframe:      filter.Timeframe,
		Search:         search,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("count public events: %w", err)
	}
	offset := (filter.Page - 1) * filter.PageSize
	rows, err := r.q.ListPublicEvents(ctx, db.ListPublicEventsParams{
		CategoryID:     catID,
		TagID:          tagID,
		AttendanceMode: filter.AttendanceMode,
		Timeframe:      filter.Timeframe,
		Search:         search,
		LimitCount:     int32(filter.PageSize),
		OffsetCount:    int32(offset),
	})
	if err != nil {
		return nil, 0, fmt.Errorf("list public events: %w", err)
	}
	items, err := r.hydrate(ctx, rows)
	if err != nil {
		return nil, 0, err
	}
	return items, total, nil
}
