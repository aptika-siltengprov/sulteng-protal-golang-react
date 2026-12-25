package events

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

func (r *Repository) Create(ctx context.Context, event Event, tagIDs []string) (Event, error) {
	id, err := platformdb.NewUUIDv7()
	if err != nil {
		return Event{}, fmt.Errorf("generate event uuid: %w", err)
	}
	catID, err := platformdb.ToNullUUID(event.CategoryID)
	if err != nil {
		return Event{}, fmt.Errorf("parse category id: %w", err)
	}
	createdBy, err := platformdb.ToNullUUID(event.CreatedBy)
	if err != nil {
		return Event{}, fmt.Errorf("parse created_by id: %w", err)
	}
	updatedBy, err := platformdb.ToNullUUID(event.UpdatedBy)
	if err != nil {
		return Event{}, fmt.Errorf("parse updated_by id: %w", err)
	}
	var created db.Event
	err = r.withTx(ctx, func(q *db.Queries) error {
		var createErr error
		created, createErr = q.CreateEvent(ctx, db.CreateEventParams{
			ID:                 id,
			Title:              event.Title,
			Slug:               event.Slug,
			Summary:            platformdb.ToPgText(event.Summary),
			Description:        platformdb.ToPgText(event.Description),
			StartsAt:           platformdb.ToPgTimestamptz(event.StartsAt),
			EndsAt:             platformdb.ToNullTimestamptz(event.EndsAt),
			IsAllDay:           event.IsAllDay,
			Timezone:           event.Timezone,
			AttendanceMode:     event.AttendanceMode,
			VenueName:          platformdb.ToPgText(event.VenueName),
			VenueAddress:       platformdb.ToPgText(event.VenueAddress),
			OnlineUrl:          platformdb.ToPgText(event.OnlineUrl),
			Organizer:          platformdb.ToPgText(event.Organizer),
			CoverImageUrl:      platformdb.ToPgText(event.CoverImageUrl),
			ContactInfo:        platformdb.ToPgText(event.ContactInfo),
			RegistrationUrl:    platformdb.ToPgText(event.RegistrationUrl),
			CategoryID:         catID,
			Status:             event.Status,
			PublishedAt:        platformdb.ToNullTimestamptz(event.PublishedAt),
			CancelledAt:        platformdb.ToNullTimestamptz(event.CancelledAt),
			CancellationReason: platformdb.ToPgText(event.CancellationReason),
			CreatedBy:          createdBy,
			UpdatedBy:          updatedBy,
		})
		if createErr != nil {
			return mapPGError(createErr)
		}
		return r.replaceTags(ctx, q, created.ID, tagIDs)
	})
	if err != nil {
		return Event{}, err
	}
	items, err := r.hydrate(ctx, []db.Event{created})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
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

func (r *Repository) Update(ctx context.Context, patch UpdatePatch, replaceTags bool, tagIDs []string) (Event, error) {
	pgID, err := platformdb.ParseUUID(patch.ID)
	if err != nil {
		return Event{}, ErrNotFound
	}
	catID, err := platformdb.ToNullUUID(patch.CategoryID.Value)
	if err != nil {
		return Event{}, fmt.Errorf("parse category id: %w", err)
	}
	updatedBy, err := platformdb.ToNullUUID(patch.UpdatedBy)
	if err != nil {
		return Event{}, fmt.Errorf("parse updated_by id: %w", err)
	}
	params := db.UpdateEventParams{
		ID:                    pgID,
		SetTitle:              patch.Title.Set && patch.Title.Value != nil,
		SetSlug:               patch.Slug.Set && patch.Slug.Value != nil,
		SetSummary:            patch.Summary.Set,
		Summary:               platformdb.ToPgText(patch.Summary.Value),
		SetDescription:        patch.Description.Set,
		Description:           platformdb.ToPgText(patch.Description.Value),
		SetStartsAt:           patch.StartsAt.Set && patch.StartsAt.Value != nil,
		SetEndsAt:             patch.EndsAt.Set,
		EndsAt:                platformdb.ToNullTimestamptz(patch.EndsAt.Value),
		SetIsAllDay:           patch.IsAllDay != nil,
		SetTimezone:           patch.Timezone.Set && patch.Timezone.Value != nil,
		SetAttendanceMode:     patch.AttendanceMode != nil,
		SetVenueName:          patch.VenueName.Set,
		VenueName:             platformdb.ToPgText(patch.VenueName.Value),
		SetVenueAddress:       patch.VenueAddress.Set,
		VenueAddress:          platformdb.ToPgText(patch.VenueAddress.Value),
		SetOnlineUrl:          patch.OnlineUrl.Set,
		OnlineUrl:             platformdb.ToPgText(patch.OnlineUrl.Value),
		SetOrganizer:          patch.Organizer.Set,
		Organizer:             platformdb.ToPgText(patch.Organizer.Value),
		SetCoverImageUrl:      patch.CoverImageUrl.Set,
		CoverImageUrl:         platformdb.ToPgText(patch.CoverImageUrl.Value),
		SetContactInfo:        patch.ContactInfo.Set,
		ContactInfo:           platformdb.ToPgText(patch.ContactInfo.Value),
		SetRegistrationUrl:    patch.RegistrationUrl.Set,
		RegistrationUrl:       platformdb.ToPgText(patch.RegistrationUrl.Value),
		SetCategoryID:         patch.CategoryID.Set,
		CategoryID:            catID,
		SetStatus:             patch.Status != nil,
		SetPublishedAt:        patch.PublishedAt.Set,
		PublishedAt:           platformdb.ToNullTimestamptz(patch.PublishedAt.Value),
		SetCancelledAt:        patch.CancelledAt.Set,
		CancelledAt:           platformdb.ToNullTimestamptz(patch.CancelledAt.Value),
		SetCancellationReason: patch.CancellationReason.Set,
		CancellationReason:    platformdb.ToPgText(patch.CancellationReason.Value),
		UpdatedBy:             updatedBy,
	}
	if params.SetTitle {
		params.Title = *patch.Title.Value
	}
	if params.SetSlug {
		params.Slug = *patch.Slug.Value
	}
	if params.SetStartsAt {
		params.StartsAt = platformdb.ToPgTimestamptz(*patch.StartsAt.Value)
	}
	if params.SetIsAllDay {
		params.IsAllDay = *patch.IsAllDay
	}
	if params.SetTimezone {
		params.Timezone = *patch.Timezone.Value
	}
	if params.SetAttendanceMode {
		params.AttendanceMode = *patch.AttendanceMode
	}
	if params.SetStatus {
		params.Status = *patch.Status
	}

	var updated db.Event
	err = r.withTx(ctx, func(q *db.Queries) error {
		var updateErr error
		updated, updateErr = q.UpdateEvent(ctx, params)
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
		return Event{}, err
	}
	items, err := r.hydrate(ctx, []db.Event{updated})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) Archive(ctx context.Context, id string, actorID string) (Event, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	actor, err := platformdb.ToNullUUID(&actorID)
	if err != nil {
		return Event{}, fmt.Errorf("parse actor id: %w", err)
	}
	row, err := r.q.ArchiveEvent(ctx, db.ArchiveEventParams{
		ID:        pgID,
		UpdatedBy: actor,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, fmt.Errorf("archive event: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) Restore(ctx context.Context, id string, actorID string) (Event, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	actor, err := platformdb.ToNullUUID(&actorID)
	if err != nil {
		return Event{}, fmt.Errorf("parse actor id: %w", err)
	}
	row, err := r.q.RestoreEvent(ctx, db.RestoreEventParams{
		ID:        pgID,
		UpdatedBy: actor,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, fmt.Errorf("restore event: %w", err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) replaceTags(ctx context.Context, q *db.Queries, eventID pgtype.UUID, tagIDs []string) error {
	if err := q.DeleteEventTags(ctx, eventID); err != nil {
		return fmt.Errorf("clear event tags: %w", err)
	}
	for _, raw := range tagIDs {
		tagID, err := platformdb.ParseUUID(raw)
		if err != nil {
			return ValidationError{Detail: "One or more tag IDs are invalid."}
		}
		if err := q.AddEventTag(ctx, db.AddEventTagParams{
			EventID: eventID,
			TagID:   tagID,
		}); err != nil {
			return fmt.Errorf("add event tag: %w", err)
		}
	}
	return nil
}

func (r *Repository) hydrate(ctx context.Context, rows []db.Event) ([]Event, error) {
	if len(rows) == 0 {
		return []Event{}, nil
	}
	eventIDs := make([]pgtype.UUID, 0, len(rows))
	for _, row := range rows {
		eventIDs = append(eventIDs, row.ID)
	}

	tagMap := make(map[string][]string, len(rows))
	tagRows, err := r.q.ListEventTagIDsByEventIDs(ctx, eventIDs)
	if err != nil {
		return nil, fmt.Errorf("list event tag ids: %w", err)
	}
	for _, tr := range tagRows {
		evID := platformdb.UUIDString(tr.EventID)
		tagMap[evID] = append(tagMap[evID], platformdb.UUIDString(tr.TagID))
	}

	items := make([]Event, 0, len(rows))
	for _, row := range rows {
		idStr := platformdb.UUIDString(row.ID)
		ev := Event{
			ID:                 idStr,
			Title:              row.Title,
			Slug:               row.Slug,
			Summary:            platformdb.FromPgText(row.Summary),
			Description:        platformdb.FromPgText(row.Description),
			StartsAt:           row.StartsAt.Time.UTC(),
			EndsAt:             platformdb.FromPgTimestamptz(row.EndsAt),
			IsAllDay:           row.IsAllDay,
			Timezone:           row.Timezone,
			AttendanceMode:     row.AttendanceMode,
			VenueName:          platformdb.FromPgText(row.VenueName),
			VenueAddress:       platformdb.FromPgText(row.VenueAddress),
			OnlineUrl:          platformdb.FromPgText(row.OnlineUrl),
			Organizer:          platformdb.FromPgText(row.Organizer),
			CoverImageUrl:      platformdb.FromPgText(row.CoverImageUrl),
			ContactInfo:        platformdb.FromPgText(row.ContactInfo),
			RegistrationUrl:    platformdb.FromPgText(row.RegistrationUrl),
			CategoryID:         platformdb.FromNullUUID(row.CategoryID),
			TagIDs:             tagMap[idStr],
			Tags:               []TaxonomyRef{},
			Status:             row.Status,
			PublishedAt:        platformdb.FromPgTimestamptz(row.PublishedAt),
			CancelledAt:        platformdb.FromPgTimestamptz(row.CancelledAt),
			CancellationReason: platformdb.FromPgText(row.CancellationReason),
			ArchivedAt:         platformdb.FromPgTimestamptz(row.ArchivedAt),
			CreatedBy:          platformdb.FromNullUUID(row.CreatedBy),
			UpdatedBy:          platformdb.FromNullUUID(row.UpdatedBy),
			CreatedAt:          row.CreatedAt.Time.UTC(),
			UpdatedAt:          row.UpdatedAt.Time.UTC(),
		}
		if ev.TagIDs == nil {
			ev.TagIDs = []string{}
		}
		items = append(items, ev)
	}
	return items, nil
}

func mapPGError(err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		switch pgErr.Code {
		case "23505":
			if pgErr.ConstraintName == "events_slug_key" {
				return ErrSlugTaken
			}
		case "23514":
			if pgErr.ConstraintName == "events_ends_at_after_starts_at" {
				return ValidationError{Detail: "endsAt must be greater than or equal to startsAt."}
			}
		}
	}
	return err
}
