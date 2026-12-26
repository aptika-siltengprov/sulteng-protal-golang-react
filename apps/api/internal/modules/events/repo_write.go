package events

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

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
