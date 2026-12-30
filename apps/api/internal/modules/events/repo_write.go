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
	relatedArticleID, err := platformdb.ToNullUUID(event.RelatedArticleID)
	if err != nil {
		return Event{}, fmt.Errorf("parse related article id: %w", err)
	}
	rundownJSON, err := marshalJSONArray(event.Rundown)
	if err != nil {
		return Event{}, fmt.Errorf("marshal rundown: %w", err)
	}
	speakersJSON, err := marshalJSONArray(event.Speakers)
	if err != nil {
		return Event{}, fmt.Errorf("marshal speakers: %w", err)
	}
	requirementsJSON, err := marshalJSONArray(event.Requirements)
	if err != nil {
		return Event{}, fmt.Errorf("marshal requirements: %w", err)
	}
	benefitsJSON, err := marshalJSONArray(event.Benefits)
	if err != nil {
		return Event{}, fmt.Errorf("marshal benefits: %w", err)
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
			Featured:           event.Featured,
			FeeLabel:           platformdb.ToPgText(event.FeeLabel),
			Regency:            platformdb.ToPgText(event.Regency),
			ImageAlt:           platformdb.ToPgText(event.ImageAlt),
			Capacity:           toPgInt4(event.Capacity),
			RegisteredCount:    event.RegisteredCount,
			Rundown:            rundownJSON,
			Speakers:           speakersJSON,
			Requirements:       requirementsJSON,
			Benefits:           benefitsJSON,
			RelatedArticleID:   relatedArticleID,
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
	relatedArticleID, err := platformdb.ToNullUUID(patch.RelatedArticleID.Value)
	if err != nil {
		return Event{}, fmt.Errorf("parse related article id: %w", err)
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
		SetFeatured:           patch.Featured != nil,
		SetFeeLabel:           patch.FeeLabel.Set,
		FeeLabel:              platformdb.ToPgText(patch.FeeLabel.Value),
		SetRegency:            patch.Regency.Set,
		Regency:               platformdb.ToPgText(patch.Regency.Value),
		SetImageAlt:           patch.ImageAlt.Set,
		ImageAlt:              platformdb.ToPgText(patch.ImageAlt.Value),
		SetCapacity:           patch.Capacity.Set,
		Capacity:              toPgInt4(patch.Capacity.Value),
		SetRegisteredCount:    patch.RegisteredCount != nil,
		SetRundown:            patch.RundownSet,
		SetSpeakers:           patch.SpeakersSet,
		SetRequirements:       patch.RequirementsSet,
		SetBenefits:           patch.BenefitsSet,
		SetRelatedArticleID:   patch.RelatedArticleID.Set,
		RelatedArticleID:      relatedArticleID,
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
	if params.SetFeatured {
		params.Featured = *patch.Featured
	}
	if params.SetRegisteredCount {
		params.RegisteredCount = *patch.RegisteredCount
	}
	if params.SetRundown {
		b, marshalErr := marshalJSONArray(patch.Rundown)
		if marshalErr != nil {
			return Event{}, fmt.Errorf("marshal rundown: %w", marshalErr)
		}
		params.Rundown = b
	}
	if params.SetSpeakers {
		b, marshalErr := marshalJSONArray(patch.Speakers)
		if marshalErr != nil {
			return Event{}, fmt.Errorf("marshal speakers: %w", marshalErr)
		}
		params.Speakers = b
	}
	if params.SetRequirements {
		b, marshalErr := marshalJSONArray(patch.Requirements)
		if marshalErr != nil {
			return Event{}, fmt.Errorf("marshal requirements: %w", marshalErr)
		}
		params.Requirements = b
	}
	if params.SetBenefits {
		b, marshalErr := marshalJSONArray(patch.Benefits)
		if marshalErr != nil {
			return Event{}, fmt.Errorf("marshal benefits: %w", marshalErr)
		}
		params.Benefits = b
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

func (r *Repository) AdjustRegisteredCount(ctx context.Context, id string, delta int32, actorID string) (Event, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return Event{}, ErrNotFound
	}
	actor, err := platformdb.ToNullUUID(&actorID)
	if err != nil {
		return Event{}, fmt.Errorf("parse actor id: %w", err)
	}
	row, err := r.q.AdjustEventRegisteredCount(ctx, db.AdjustEventRegisteredCountParams{
		ID:        pgID,
		Delta:     delta,
		UpdatedBy: actor,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			if _, lookupErr := r.q.GetEventByID(ctx, pgID); lookupErr != nil {
				if errors.Is(lookupErr, pgx.ErrNoRows) {
					return Event{}, ErrNotFound
				}
				return Event{}, fmt.Errorf("lookup event after registered count adjustment: %w", lookupErr)
			}
			return Event{}, ErrRegisteredCountBounds
		}
		return Event{}, mapPGError(err)
	}
	items, err := r.hydrate(ctx, []db.Event{row})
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
