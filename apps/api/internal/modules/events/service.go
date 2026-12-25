package events

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
)

type Service struct {
	store Store
	staff StaffAuthenticator
	now   func() time.Time
}

func NewService(store Store, staff StaffAuthenticator) *Service {
	return &Service{
		store: store,
		staff: staff,
		now:   func() time.Time { return time.Now().UTC() },
	}
}

func (s *Service) Authenticate(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
	if staffID == "" {
		return StaffIdentity{}, ErrUnauthorized
	}
	identity, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}
	if !identity.IsActive || identity.DeletedAt != nil || identity.SessionVersion != sessionVersion {
		return StaffIdentity{}, ErrUnauthorized
	}
	if identity.MustChangePassword {
		if identity.TempPasswordExpiresAt != nil && s.now().After(*identity.TempPasswordExpiresAt) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, ErrPasswordChangeRequired
	}
	return identity, nil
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

	ev := Event{
		Title:           title,
		Slug:            slug,
		Summary:         trimOptionalString(input.Summary),
		Description:     trimOptionalString(input.Description),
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

	return s.store.Create(ctx, ev, tagIDs)
}

func (s *Service) GetByID(ctx context.Context, id string) (Event, error) {
	return s.store.GetByID(ctx, id)
}

func (s *Service) GetPublicBySlug(ctx context.Context, slug string) (Event, error) {
	normalized := strings.TrimSpace(slug)
	if normalized == "" {
		return Event{}, ErrNotFound
	}
	return s.store.GetPublicBySlug(ctx, normalized)
}

func (s *Service) ListAdmin(ctx context.Context, filter AdminListFilter) (ListResult, error) {
	if filter.Status != "" && !IsValidStatus(filter.Status) {
		return ListResult{}, ValidationError{Detail: "status must be draft, published, or cancelled."}
	}
	if filter.AttendanceMode != "" && !IsValidAttendanceMode(filter.AttendanceMode) {
		return ListResult{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
	}
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	items, total, err := s.store.ListAdmin(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      items,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalItems: total,
		TotalPages: calcTotalPages(total, filter.PageSize),
	}, nil
}

func (s *Service) ListPublic(ctx context.Context, filter PublicListFilter) (ListResult, error) {
	if filter.AttendanceMode != "" && !IsValidAttendanceMode(filter.AttendanceMode) {
		return ListResult{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
	}
	if filter.Timeframe == "" {
		filter.Timeframe = TimeframeAll
	}
	if !IsValidTimeframe(filter.Timeframe) {
		return ListResult{}, ValidationError{Detail: "timeframe must be upcoming, past, or all."}
	}
	filter.Page, filter.PageSize = normalizePagination(filter.Page, filter.PageSize)

	items, total, err := s.store.ListPublic(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      items,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalItems: total,
		TotalPages: calcTotalPages(total, filter.PageSize),
	}, nil
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (Event, error) {
	existing, err := s.store.GetByID(ctx, input.ID)
	if err != nil {
		return Event{}, err
	}
	prevCategoryID := existing.CategoryID
	prevTagIDs := make([]string, 0, len(existing.Tags))
	for _, t := range existing.Tags {
		prevTagIDs = append(prevTagIDs, t.ID)
	}
	prevStatus := existing.Status

	ev := existing
	if input.Title.Set {
		trimmed := trimOptionalString(input.Title.Value)
		if trimmed == nil {
			return Event{}, ValidationError{Detail: "title is required."}
		}
		ev.Title = *trimmed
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
	}
	if input.Summary.Set {
		ev.Summary = trimOptionalString(input.Summary.Value)
	}
	if input.Description.Set {
		ev.Description = trimOptionalString(input.Description.Value)
	}
	if input.StartsAt.Set {
		if input.StartsAt.Value == nil {
			return Event{}, ValidationError{Detail: "startsAt is required."}
		}
		ev.StartsAt = input.StartsAt.Value.UTC()
	}
	if input.EndsAt.Set {
		if input.EndsAt.Value == nil {
			ev.EndsAt = nil
		} else {
			t := input.EndsAt.Value.UTC()
			ev.EndsAt = &t
		}
	}
	if ev.EndsAt != nil && ev.EndsAt.Before(ev.StartsAt) {
		return Event{}, ValidationError{Detail: "endsAt must be greater than or equal to startsAt."}
	}
	if input.IsAllDay != nil {
		ev.IsAllDay = *input.IsAllDay
	}
	if input.Timezone.Set {
		trimmed := trimOptionalString(input.Timezone.Value)
		if trimmed == nil {
			ev.Timezone = DefaultTimezone
		} else {
			ev.Timezone = *trimmed
		}
	}
	if input.AttendanceMode != nil {
		if !IsValidAttendanceMode(*input.AttendanceMode) {
			return Event{}, ValidationError{Detail: "attendanceMode must be in_person, online, or hybrid."}
		}
		ev.AttendanceMode = *input.AttendanceMode
	}
	if input.VenueName.Set {
		ev.VenueName = trimOptionalString(input.VenueName.Value)
	}
	if input.VenueAddress.Set {
		ev.VenueAddress = trimOptionalString(input.VenueAddress.Value)
	}
	if input.OnlineUrl.Set {
		ev.OnlineUrl = trimOptionalString(input.OnlineUrl.Value)
	}
	if input.Organizer.Set {
		ev.Organizer = trimOptionalString(input.Organizer.Value)
	}
	if input.CoverImageUrl.Set {
		ev.CoverImageUrl = trimOptionalString(input.CoverImageUrl.Value)
	}
	if input.ContactInfo.Set {
		ev.ContactInfo = trimOptionalString(input.ContactInfo.Value)
	}
	if input.RegistrationUrl.Set {
		ev.RegistrationUrl = trimOptionalString(input.RegistrationUrl.Value)
	}
	if input.CategoryID.Set {
		ev.CategoryID = trimOptionalString(input.CategoryID.Value)
	}
	if input.Status != nil {
		if !IsValidStatus(*input.Status) {
			return Event{}, ValidationError{Detail: "status must be draft, published, or cancelled."}
		}
		ev.Status = *input.Status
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
	case StatusPublished:
		if ev.PublishedAt == nil {
			ev.PublishedAt = &now
		}
		ev.CancelledAt = nil
		ev.CancellationReason = nil
	case StatusCancelled:
		if prevStatus != StatusCancelled || ev.CancelledAt == nil {
			ev.CancelledAt = &now
		}
		if input.CancellationReason.Set {
			ev.CancellationReason = trimOptionalString(input.CancellationReason.Value)
		}
	}

	ev.UpdatedBy = trimOptionalString(&input.ActorID)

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

	return s.store.Update(ctx, ev, input.TagIDsSet, tagIDs)
}

func (s *Service) Archive(ctx context.Context, id string, actorID string) (Event, error) {
	return s.store.Archive(ctx, id, actorID)
}

func (s *Service) Restore(ctx context.Context, id string, actorID string) (Event, error) {
	return s.store.Restore(ctx, id, actorID)
}

func (s *Service) validateCategory(ctx context.Context, categoryID *string, prevCategoryID *string) error {
	if categoryID == nil {
		return nil
	}
	cat, err := s.store.GetCategory(ctx, *categoryID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return ValidationError{Detail: "Selected category does not exist."}
		}
		return err
	}
	if cat.ContentType != "event" {
		return ValidationError{Detail: "Only event categories can be assigned to an event."}
	}
	unchanged := prevCategoryID != nil && *prevCategoryID == *categoryID
	if cat.ArchivedAt != nil && !unchanged {
		return ValidationError{Detail: "Archived categories cannot be newly assigned to an event."}
	}
	return nil
}

func (s *Service) validateTags(ctx context.Context, tagIDs []string, prevTagIDs []string) error {
	if len(tagIDs) == 0 {
		return nil
	}
	tags, err := s.store.GetTags(ctx, tagIDs)
	if err != nil {
		return err
	}
	if len(tags) != len(tagIDs) {
		return ValidationError{Detail: "One or more selected tags do not exist."}
	}
	for _, tag := range tags {
		if tag.ArchivedAt != nil && !slices.Contains(prevTagIDs, tag.ID) {
			return ValidationError{Detail: "Archived tags cannot be newly assigned to an event."}
		}
	}
	return nil
}

func validateURLs(ev Event) error {
	if err := validateHTTPURL("onlineUrl", ev.OnlineUrl); err != nil {
		return err
	}
	if err := validateHTTPURL("registrationUrl", ev.RegistrationUrl); err != nil {
		return err
	}
	if err := validateHTTPURL("coverImageUrl", ev.CoverImageUrl); err != nil {
		return err
	}
	return nil
}

func validatePublishRequirements(ev Event) error {
	if ev.Status != StatusPublished {
		return nil
	}
	if (ev.AttendanceMode == AttendanceInPerson || ev.AttendanceMode == AttendanceHybrid) && ev.VenueName == nil {
		return ValidationError{Detail: "venueName is required when publishing an in_person or hybrid event."}
	}
	if (ev.AttendanceMode == AttendanceOnline || ev.AttendanceMode == AttendanceHybrid) && ev.OnlineUrl == nil {
		return ValidationError{Detail: "onlineUrl is required when publishing an online or hybrid event."}
	}
	return nil
}

func normalizePagination(page, pageSize int) (int, int) {
	if page < 1 {
		page = DefaultPage
	}
	if pageSize < 1 {
		pageSize = DefaultPageSize
	}
	if pageSize > MaxPageSize {
		pageSize = MaxPageSize
	}
	return page, pageSize
}

func calcTotalPages(total int64, pageSize int) int {
	if total == 0 {
		return 0
	}
	pages := int(total) / pageSize
	if int(total)%pageSize != 0 {
		pages++
	}
	return pages
}

func dedupeStrings(in []string) []string {
	if len(in) == 0 {
		return nil
	}
	seen := make(map[string]struct{}, len(in))
	out := make([]string, 0, len(in))
	for _, raw := range in {
		trimmed := strings.TrimSpace(raw)
		if trimmed == "" {
			continue
		}
		if _, ok := seen[trimmed]; ok {
			continue
		}
		seen[trimmed] = struct{}{}
		out = append(out, trimmed)
	}
	return out
}
