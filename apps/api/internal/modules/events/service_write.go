package events

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	"gov-portal/api/internal/platform/richtext"
)

func sanitizeEventDescription(raw *string) (*string, error) {
	cleaned, err := richtext.Sanitize(raw)
	if err != nil {
		if errors.Is(err, richtext.ErrTooLarge) {
			return nil, ValidationError{Detail: "description must not exceed 256 KB."}
		}
		return nil, err
	}
	return cleaned, nil
}

func (s *Service) Create(ctx context.Context, input CreateInput) (Event, error) {
	title := strings.TrimSpace(input.Title)
	if title == "" {
		return Event{}, ValidationError{Detail: "title is required."}
	}

	rawSlug := title
	if input.Slug != nil && strings.TrimSpace(*input.Slug) != "" {
		rawSlug = *input.Slug
	}
	slug := NormalizeSlug(rawSlug)
	if slug == "" {
		return Event{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
	}

	timezone := DefaultTimezone
	if input.Timezone != nil && strings.TrimSpace(*input.Timezone) != "" {
		timezone = strings.TrimSpace(*input.Timezone)
	}
	if err := validateTimezone(timezone); err != nil {
		return Event{}, err
	}

	attendanceMode := AttendanceInPerson
	if input.AttendanceMode != nil && strings.TrimSpace(*input.AttendanceMode) != "" {
		attendanceMode = strings.TrimSpace(*input.AttendanceMode)
	}
	if !IsValidAttendanceMode(attendanceMode) {
		return Event{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
	}

	status := StatusDraft
	if input.Status != nil && strings.TrimSpace(*input.Status) != "" {
		status = strings.TrimSpace(*input.Status)
	}
	if !IsValidStatus(status) {
		return Event{}, ValidationError{Detail: "status must be draft, published, or cancelled."}
	}

	startsAt := input.StartsAt.UTC()
	var endsAt *time.Time
	if input.EndsAt != nil {
		t := input.EndsAt.UTC()
		if t.Before(startsAt) {
			return Event{}, ValidationError{Detail: "endsAt must be greater than or equal to startsAt."}
		}
		endsAt = &t
	}

	description, err := sanitizeEventDescription(input.Description)
	if err != nil {
		return Event{}, err
	}

	ev := Event{
		Title:           title,
		Slug:            slug,
		Summary:         trimOptionalString(input.Summary),
		Description:     description,
		StartsAt:        startsAt,
		EndsAt:          endsAt,
		IsAllDay:        input.IsAllDay,
		Timezone:        timezone,
		AttendanceMode:  attendanceMode,
		VenueName:       trimOptionalString(input.VenueName),
		VenueAddress:    trimOptionalString(input.VenueAddress),
		OnlineUrl:       trimOptionalString(input.OnlineUrl),
		Organizer:       trimOptionalString(input.Organizer),
		CoverImageUrl:   trimOptionalString(input.CoverImageUrl),
		ContactInfo:     trimOptionalString(input.ContactInfo),
		RegistrationUrl: trimOptionalString(input.RegistrationUrl),
		CategoryID:      trimOptionalString(input.CategoryID),
		Status:          status,
		CreatedBy:       trimOptionalString(&input.ActorID),
		UpdatedBy:       trimOptionalString(&input.ActorID),
	}

	if err := validateURLs(ev); err != nil {
		return Event{}, err
	}
	if err := validatePublishRequirements(ev); err != nil {
		return Event{}, err
	}

	now := s.now()
	switch status {
	case StatusPublished:
		ev.PublishedAt = &now
	case StatusCancelled:
		ev.CancelledAt = &now
		ev.CancellationReason = trimOptionalString(input.CancellationReason)
	}

	if err := s.validateCategory(ctx, ev.CategoryID, nil); err != nil {
		return Event{}, err
	}
	tagIDs := dedupeStrings(input.TagIDs)
	if err := s.validateTags(ctx, tagIDs, nil); err != nil {
		return Event{}, err
	}

	created, err := s.store.Create(ctx, ev, tagIDs)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, created)
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (Event, error) {
	existing, err := s.store.GetByID(ctx, input.ID)
	if err != nil {
		return Event{}, err
	}
	prevCategoryID := existing.CategoryID
	prevTagIDs := slices.Clone(existing.TagIDs)
	prevStatus := existing.Status

	ev := existing
	patch := UpdatePatch{
		ID:        input.ID,
		UpdatedBy: trimOptionalString(&input.ActorID),
	}
	if input.Title.Set {
		trimmed := trimOptionalString(input.Title.Value)
		if trimmed == nil {
			return Event{}, ValidationError{Detail: "title is required."}
		}
		ev.Title = *trimmed
		patch.Title = OptionalString{Set: true, Value: trimmed}
	}
	if input.Slug.Set {
		trimmed := trimOptionalString(input.Slug.Value)
		if trimmed == nil {
			return Event{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		slug := NormalizeSlug(*trimmed)
		if slug == "" {
			return Event{}, ValidationError{Detail: "slug must contain at least one letter or digit."}
		}
		ev.Slug = slug
		patch.Slug = OptionalString{Set: true, Value: &slug}
	}
	if input.Summary.Set {
		v := trimOptionalString(input.Summary.Value)
		ev.Summary = v
		patch.Summary = OptionalString{Set: true, Value: v}
	}
	if input.Description.Set {
		v, err := sanitizeEventDescription(input.Description.Value)
		if err != nil {
			return Event{}, err
		}
		ev.Description = v
		patch.Description = OptionalString{Set: true, Value: v}
	}
	if input.StartsAt.Set {
		if input.StartsAt.Value == nil {
			return Event{}, ValidationError{Detail: "startsAt is required."}
		}
		t := input.StartsAt.Value.UTC()
		ev.StartsAt = t
		patch.StartsAt = OptionalTime{Set: true, Value: &t}
	}
	if input.EndsAt.Set {
		if input.EndsAt.Value == nil {
			ev.EndsAt = nil
			patch.EndsAt = OptionalTime{Set: true, Value: nil}
		} else {
			t := input.EndsAt.Value.UTC()
			ev.EndsAt = &t
			patch.EndsAt = OptionalTime{Set: true, Value: &t}
		}
	}
	if ev.EndsAt != nil && ev.EndsAt.Before(ev.StartsAt) {
		return Event{}, ValidationError{Detail: "endsAt must be greater than or equal to startsAt."}
	}
	if input.IsAllDay != nil {
		ev.IsAllDay = *input.IsAllDay
		patch.IsAllDay = input.IsAllDay
	}
	if input.Timezone.Set {
		trimmed := trimOptionalString(input.Timezone.Value)
		tz := DefaultTimezone
		if trimmed != nil {
			tz = *trimmed
		}
		if err := validateTimezone(tz); err != nil {
			return Event{}, err
		}
		ev.Timezone = tz
		patch.Timezone = OptionalString{Set: true, Value: &tz}
	}
	if input.AttendanceMode != nil {
		if !IsValidAttendanceMode(*input.AttendanceMode) {
			return Event{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
		}
		ev.AttendanceMode = *input.AttendanceMode
		patch.AttendanceMode = input.AttendanceMode
	}
	if input.VenueName.Set {
		v := trimOptionalString(input.VenueName.Value)
		ev.VenueName = v
		patch.VenueName = OptionalString{Set: true, Value: v}
	}
	if input.VenueAddress.Set {
		v := trimOptionalString(input.VenueAddress.Value)
		ev.VenueAddress = v
		patch.VenueAddress = OptionalString{Set: true, Value: v}
	}
	if input.OnlineUrl.Set {
		v := trimOptionalString(input.OnlineUrl.Value)
		ev.OnlineUrl = v
		patch.OnlineUrl = OptionalString{Set: true, Value: v}
	}
	if input.Organizer.Set {
		v := trimOptionalString(input.Organizer.Value)
		ev.Organizer = v
		patch.Organizer = OptionalString{Set: true, Value: v}
	}
	if input.CoverImageUrl.Set {
		v := trimOptionalString(input.CoverImageUrl.Value)
		ev.CoverImageUrl = v
		patch.CoverImageUrl = OptionalString{Set: true, Value: v}
	}
	if input.ContactInfo.Set {
		v := trimOptionalString(input.ContactInfo.Value)
		ev.ContactInfo = v
		patch.ContactInfo = OptionalString{Set: true, Value: v}
	}
	if input.RegistrationUrl.Set {
		v := trimOptionalString(input.RegistrationUrl.Value)
		ev.RegistrationUrl = v
		patch.RegistrationUrl = OptionalString{Set: true, Value: v}
	}
	if input.CategoryID.Set {
		v := trimOptionalString(input.CategoryID.Value)
		ev.CategoryID = v
		patch.CategoryID = OptionalString{Set: true, Value: v}
	}
	if input.Status != nil {
		if !IsValidStatus(*input.Status) {
			return Event{}, ValidationError{Detail: "status must be draft, published, or cancelled."}
		}
		if *input.Status != prevStatus && existing.ArchivedAt != nil {
			return Event{}, ValidationError{Detail: "Archived events must be restored before changing status."}
		}
		ev.Status = *input.Status
		patch.Status = input.Status
	}

	if err := validateURLs(ev); err != nil {
		return Event{}, err
	}
	if err := validatePublishRequirements(ev); err != nil {
		return Event{}, err
	}

	now := s.now()
	switch ev.Status {
	case StatusDraft:
		ev.CancelledAt = nil
		ev.CancellationReason = nil
		if input.Status != nil {
			patch.CancelledAt = OptionalTime{Set: true, Value: nil}
			patch.CancellationReason = OptionalString{Set: true, Value: nil}
		}
	case StatusPublished:
		if ev.PublishedAt == nil {
			ev.PublishedAt = &now
			patch.PublishedAt = OptionalTime{Set: true, Value: &now}
		}
		ev.CancelledAt = nil
		ev.CancellationReason = nil
		if input.Status != nil {
			patch.CancelledAt = OptionalTime{Set: true, Value: nil}
			patch.CancellationReason = OptionalString{Set: true, Value: nil}
		}
	case StatusCancelled:
		if prevStatus != StatusCancelled || ev.CancelledAt == nil {
			ev.CancelledAt = &now
			patch.CancelledAt = OptionalTime{Set: true, Value: &now}
		}
		if input.CancellationReason.Set {
			v := trimOptionalString(input.CancellationReason.Value)
			ev.CancellationReason = v
			patch.CancellationReason = OptionalString{Set: true, Value: v}
		}
	}

	if input.CategoryID.Set {
		if err := s.validateCategory(ctx, ev.CategoryID, prevCategoryID); err != nil {
			return Event{}, err
		}
	}
	var tagIDs []string
	if input.TagIDsSet {
		tagIDs = dedupeStrings(input.TagIDs)
		if err := s.validateTags(ctx, tagIDs, prevTagIDs); err != nil {
			return Event{}, err
		}
	}

	updated, err := s.store.Update(ctx, patch, input.TagIDsSet, tagIDs)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, updated)
}

func (s *Service) Archive(ctx context.Context, id string, actorID string) (Event, error) {
	ev, err := s.store.Archive(ctx, id, actorID)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev)
}

func (s *Service) Restore(ctx context.Context, id string, actorID string) (Event, error) {
	ev, err := s.store.Restore(ctx, id, actorID)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev)
}
