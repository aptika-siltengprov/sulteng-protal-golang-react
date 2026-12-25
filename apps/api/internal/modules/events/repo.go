package events

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	"gov-portal/api/internal/gen/db"
)

type Repository struct {
	q *db.Queries
}

func NewRepository(conn db.DBTX) *Repository {
	return &Repository{q: db.New(conn)}
}

func (r *Repository) CountByCategoryID(ctx context.Context, categoryID string) (int64, error) {
	id, err := parseUUID(categoryID)
	if err != nil {
		return 0, nil
	}
	return r.q.CountEventsByCategoryID(ctx, id)
}

func (r *Repository) CountByTagID(ctx context.Context, tagID string) (int64, error) {
	id, err := parseUUID(tagID)
	if err != nil {
		return 0, nil
	}
	return r.q.CountEventsByTagID(ctx, id)
}

func (r *Repository) Create(ctx context.Context, event Event, tagIDs []string) (Event, error) {
	id, err := uuid.NewV7()
	if err != nil {
		return Event{}, fmt.Errorf("generate event uuid: %w", err)
	}
	created, err := r.q.CreateEvent(ctx, db.CreateEventParams{
		ID:                 pgUUID(id),
		Title:              event.Title,
		Slug:               event.Slug,
		Summary:            toPGText(event.Summary),
		Description:        toPGText(event.Description),
		StartsAt:           toPGTimestamptz(event.StartsAt),
		EndsAt:             toPGNullTimestamptz(event.EndsAt),
		IsAllDay:           event.IsAllDay,
		Timezone:           event.Timezone,
		AttendanceMode:     event.AttendanceMode,
		VenueName:          toPGText(event.VenueName),
		VenueAddress:       toPGText(event.VenueAddress),
		OnlineUrl:          toPGText(event.OnlineUrl),
		Organizer:          toPGText(event.Organizer),
		CoverImageUrl:      toPGText(event.CoverImageUrl),
		ContactInfo:        toPGText(event.ContactInfo),
		RegistrationUrl:    toPGText(event.RegistrationUrl),
		CategoryID:         toPGNullUUID(event.CategoryID),
		Status:             event.Status,
		PublishedAt:        toPGNullTimestamptz(event.PublishedAt),
		CancelledAt:        toPGNullTimestamptz(event.CancelledAt),
		CancellationReason: toPGText(event.CancellationReason),
		CreatedBy:          toPGNullUUID(event.CreatedBy),
		UpdatedBy:          toPGNullUUID(event.UpdatedBy),
	})
	if err != nil {
		return Event{}, mapPGError(err)
	}
	if err := r.replaceTags(ctx, created.ID, tagIDs); err != nil {
		return Event{}, err
	}
	items, err := r.hydrate(ctx, []db.Event{created})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) GetByID(ctx context.Context, id string) (Event, error) {
	pgID, err := parseUUID(id)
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
	search := escapeLike(filter.Search)
	catID := toPGNullUUID(filter.CategoryID)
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
	search := escapeLike(filter.Search)
	total, err := r.q.CountPublicEvents(ctx, db.CountPublicEventsParams{
		CategorySlug:   filter.CategorySlug,
		TagSlug:        filter.TagSlug,
		AttendanceMode: filter.AttendanceMode,
		Timeframe:      filter.Timeframe,
		Search:         search,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("count public events: %w", err)
	}
	offset := (filter.Page - 1) * filter.PageSize
	rows, err := r.q.ListPublicEvents(ctx, db.ListPublicEventsParams{
		CategorySlug:   filter.CategorySlug,
		TagSlug:        filter.TagSlug,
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

func (r *Repository) Update(ctx context.Context, event Event, replaceTags bool, tagIDs []string) (Event, error) {
	pgID, err := parseUUID(event.ID)
	if err != nil {
		return Event{}, ErrNotFound
	}
	updated, err := r.q.UpdateEvent(ctx, db.UpdateEventParams{
		ID:                 pgID,
		Title:              event.Title,
		Slug:               event.Slug,
		Summary:            toPGText(event.Summary),
		Description:        toPGText(event.Description),
		StartsAt:           toPGTimestamptz(event.StartsAt),
		EndsAt:             toPGNullTimestamptz(event.EndsAt),
		IsAllDay:           event.IsAllDay,
		Timezone:           event.Timezone,
		AttendanceMode:     event.AttendanceMode,
		VenueName:          toPGText(event.VenueName),
		VenueAddress:       toPGText(event.VenueAddress),
		OnlineUrl:          toPGText(event.OnlineUrl),
		Organizer:          toPGText(event.Organizer),
		CoverImageUrl:      toPGText(event.CoverImageUrl),
		ContactInfo:        toPGText(event.ContactInfo),
		RegistrationUrl:    toPGText(event.RegistrationUrl),
		CategoryID:         toPGNullUUID(event.CategoryID),
		Status:             event.Status,
		PublishedAt:        toPGNullTimestamptz(event.PublishedAt),
		CancelledAt:        toPGNullTimestamptz(event.CancelledAt),
		CancellationReason: toPGText(event.CancellationReason),
		UpdatedBy:          toPGNullUUID(event.UpdatedBy),
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Event{}, ErrNotFound
		}
		return Event{}, mapPGError(err)
	}
	if replaceTags {
		if err := r.replaceTags(ctx, updated.ID, tagIDs); err != nil {
			return Event{}, err
		}
	}
	items, err := r.hydrate(ctx, []db.Event{updated})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (r *Repository) Archive(ctx context.Context, id string, actorID string) (Event, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	actor := toPGNullUUID(&actorID)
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
	pgID, err := parseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	actor := toPGNullUUID(&actorID)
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

func (r *Repository) GetCategory(ctx context.Context, id string) (CategoryInfo, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return CategoryInfo{}, ErrNotFound
	}
	row, err := r.q.GetEventCategoryByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return CategoryInfo{}, ErrNotFound
		}
		return CategoryInfo{}, fmt.Errorf("get category: %w", err)
	}
	return CategoryInfo{
		ID:          uuidString(row.ID),
		ContentType: row.ContentType,
		Name:        row.Name,
		Slug:        row.Slug,
		ArchivedAt:  fromPGNullTimestamptz(row.ArchivedAt),
	}, nil
}

func (r *Repository) GetTags(ctx context.Context, ids []string) ([]TaxonomyRef, error) {
	if len(ids) == 0 {
		return nil, nil
	}
	pgIDs := make([]pgtype.UUID, 0, len(ids))
	for _, raw := range ids {
		id, err := parseUUID(raw)
		if err != nil {
			return nil, ValidationError{Detail: "One or more tag IDs are invalid."}
		}
		pgIDs = append(pgIDs, id)
	}
	rows, err := r.q.GetTagsByIDs(ctx, pgIDs)
	if err != nil {
		return nil, fmt.Errorf("get tags by ids: %w", err)
	}
	out := make([]TaxonomyRef, 0, len(rows))
	for _, row := range rows {
		out = append(out, TaxonomyRef{
			ID:         uuidString(row.ID),
			Name:       row.Name,
			Slug:       row.Slug,
			ArchivedAt: fromPGNullTimestamptz(row.ArchivedAt),
		})
	}
	return out, nil
}

func (r *Repository) replaceTags(ctx context.Context, eventID pgtype.UUID, tagIDs []string) error {
	if err := r.q.DeleteEventTags(ctx, eventID); err != nil {
		return fmt.Errorf("clear event tags: %w", err)
	}
	for _, raw := range tagIDs {
		tagID, err := parseUUID(raw)
		if err != nil {
			return ValidationError{Detail: "One or more tag IDs are invalid."}
		}
		if err := r.q.AddEventTag(ctx, db.AddEventTagParams{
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
	categoryIDSet := make(map[string]pgtype.UUID)
	for _, row := range rows {
		eventIDs = append(eventIDs, row.ID)
		if row.CategoryID.Valid {
			categoryIDSet[uuidString(row.CategoryID)] = row.CategoryID
		}
	}

	catMap := make(map[string]TaxonomyRef, len(categoryIDSet))
	if len(categoryIDSet) > 0 {
		catIDs := make([]pgtype.UUID, 0, len(categoryIDSet))
		for _, id := range categoryIDSet {
			catIDs = append(catIDs, id)
		}
		cats, err := r.q.ListCategoriesByIDs(ctx, catIDs)
		if err != nil {
			return nil, fmt.Errorf("list categories by ids: %w", err)
		}
		for _, c := range cats {
			idStr := uuidString(c.ID)
			catMap[idStr] = TaxonomyRef{
				ID:         idStr,
				Name:       c.Name,
				Slug:       c.Slug,
				ArchivedAt: fromPGNullTimestamptz(c.ArchivedAt),
			}
		}
	}

	tagMap := make(map[string][]TaxonomyRef, len(rows))
	tagRows, err := r.q.ListEventTagsByEventIDs(ctx, eventIDs)
	if err != nil {
		return nil, fmt.Errorf("list event tags: %w", err)
	}
	for _, tr := range tagRows {
		evID := uuidString(tr.EventID)
		tagMap[evID] = append(tagMap[evID], TaxonomyRef{
			ID:         uuidString(tr.ID),
			Name:       tr.Name,
			Slug:       tr.Slug,
			ArchivedAt: fromPGNullTimestamptz(tr.ArchivedAt),
		})
	}

	items := make([]Event, 0, len(rows))
	for _, row := range rows {
		idStr := uuidString(row.ID)
		ev := Event{
			ID:                 idStr,
			Title:              row.Title,
			Slug:               row.Slug,
			Summary:            fromPGText(row.Summary),
			Description:        fromPGText(row.Description),
			StartsAt:           row.StartsAt.Time.UTC(),
			EndsAt:             fromPGNullTimestamptz(row.EndsAt),
			IsAllDay:           row.IsAllDay,
			Timezone:           row.Timezone,
			AttendanceMode:     row.AttendanceMode,
			VenueName:          fromPGText(row.VenueName),
			VenueAddress:       fromPGText(row.VenueAddress),
			OnlineUrl:          fromPGText(row.OnlineUrl),
			Organizer:          fromPGText(row.Organizer),
			CoverImageUrl:      fromPGText(row.CoverImageUrl),
			ContactInfo:        fromPGText(row.ContactInfo),
			RegistrationUrl:    fromPGText(row.RegistrationUrl),
			CategoryID:         fromPGNullUUID(row.CategoryID),
			Tags:               tagMap[idStr],
			Status:             row.Status,
			PublishedAt:        fromPGNullTimestamptz(row.PublishedAt),
			CancelledAt:        fromPGNullTimestamptz(row.CancelledAt),
			CancellationReason: fromPGText(row.CancellationReason),
			ArchivedAt:         fromPGNullTimestamptz(row.ArchivedAt),
			CreatedBy:          fromPGNullUUID(row.CreatedBy),
			UpdatedBy:          fromPGNullUUID(row.UpdatedBy),
			CreatedAt:          row.CreatedAt.Time.UTC(),
			UpdatedAt:          row.UpdatedAt.Time.UTC(),
		}
		if ev.Tags == nil {
			ev.Tags = []TaxonomyRef{}
		}
		if ev.CategoryID != nil {
			if ref, ok := catMap[*ev.CategoryID]; ok {
				refCopy := ref
				ev.Category = &refCopy
			}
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

func parseUUID(raw string) (pgtype.UUID, error) {
	parsed, err := uuid.Parse(strings.TrimSpace(raw))
	if err != nil {
		return pgtype.UUID{}, err
	}
	return pgUUID(parsed), nil
}

func pgUUID(id uuid.UUID) pgtype.UUID {
	return pgtype.UUID{Bytes: id, Valid: true}
}

func uuidString(id pgtype.UUID) string {
	return uuid.UUID(id.Bytes).String()
}

func toPGNullUUID(raw *string) pgtype.UUID {
	if raw == nil || strings.TrimSpace(*raw) == "" {
		return pgtype.UUID{}
	}
	id, err := parseUUID(*raw)
	if err != nil {
		return pgtype.UUID{}
	}
	return id
}

func fromPGNullUUID(id pgtype.UUID) *string {
	if !id.Valid {
		return nil
	}
	s := uuidString(id)
	return &s
}

func toPGText(raw *string) pgtype.Text {
	if raw == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *raw, Valid: true}
}

func fromPGText(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	s := t.String
	return &s
}

func toPGTimestamptz(t time.Time) pgtype.Timestamptz {
	return pgtype.Timestamptz{Time: t.UTC(), Valid: true}
}

func toPGNullTimestamptz(t *time.Time) pgtype.Timestamptz {
	if t == nil {
		return pgtype.Timestamptz{}
	}
	return pgtype.Timestamptz{Time: t.UTC(), Valid: true}
}

func fromPGNullTimestamptz(t pgtype.Timestamptz) *time.Time {
	if !t.Valid {
		return nil
	}
	v := t.Time.UTC()
	return &v
}

func escapeLike(s string) string {
	s = strings.TrimSpace(s)
	if s == "" {
		return ""
	}
	r := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)
	return r.Replace(s)
}
