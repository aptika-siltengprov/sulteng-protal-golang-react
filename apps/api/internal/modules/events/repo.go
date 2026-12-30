package events

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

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
			Featured:           row.Featured,
			FeeLabel:           platformdb.FromPgText(row.FeeLabel),
			Regency:            platformdb.FromPgText(row.Regency),
			ImageAlt:           platformdb.FromPgText(row.ImageAlt),
			Capacity:           fromPgInt4(row.Capacity),
			RegisteredCount:    row.RegisteredCount,
			Rundown:            unmarshalRundown(row.Rundown),
			Speakers:           unmarshalSpeakers(row.Speakers),
			Requirements:       unmarshalStringSlice(row.Requirements),
			Benefits:           unmarshalStringSlice(row.Benefits),
			RelatedArticleID:   platformdb.FromNullUUID(row.RelatedArticleID),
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
			switch pgErr.ConstraintName {
			case "events_ends_at_after_starts_at":
				return ValidationError{Detail: "endsAt must be greater than or equal to startsAt."}
			case "events_capacity_check":
				return ValidationError{Detail: "capacity must be greater than or equal to 0."}
			case "events_registered_count_bounds":
				return ValidationError{Detail: "registeredCount must be between 0 and capacity."}
			}
		case "23503":
			if pgErr.ConstraintName == "events_related_article_id_fkey" {
				return ValidationError{Detail: "Selected related article does not exist."}
			}
		}
	}
	return err
}

func toPgInt4(v *int32) pgtype.Int4 {
	if v == nil {
		return pgtype.Int4{}
	}
	return pgtype.Int4{Int32: *v, Valid: true}
}

func fromPgInt4(v pgtype.Int4) *int32 {
	if !v.Valid {
		return nil
	}
	val := v.Int32
	return &val
}

func marshalJSONArray(v any) ([]byte, error) {
	b, err := json.Marshal(v)
	if err != nil {
		return nil, err
	}
	if string(b) == "null" {
		return []byte("[]"), nil
	}
	return b, nil
}

func unmarshalRundown(data []byte) []RundownItem {
	if len(data) == 0 {
		return []RundownItem{}
	}
	var out []RundownItem
	if err := json.Unmarshal(data, &out); err != nil || out == nil {
		return []RundownItem{}
	}
	return out
}

func unmarshalSpeakers(data []byte) []Speaker {
	if len(data) == 0 {
		return []Speaker{}
	}
	var out []Speaker
	if err := json.Unmarshal(data, &out); err != nil || out == nil {
		return []Speaker{}
	}
	return out
}

func unmarshalStringSlice(data []byte) []string {
	if len(data) == 0 {
		return []string{}
	}
	var out []string
	if err := json.Unmarshal(data, &out); err != nil || out == nil {
		return []string{}
	}
	return out
}
