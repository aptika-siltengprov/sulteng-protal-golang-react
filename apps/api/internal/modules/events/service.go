package events

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type Service struct {
	store    Store
	staff    StaffAuthenticator
	taxonomy TaxonomyReader
	now      func() time.Time
}

func NewService(store Store, staff StaffAuthenticator, taxonomy TaxonomyReader) *Service {
	return &Service{
		store:    store,
		staff:    staff,
		taxonomy: taxonomy,
		now:      func() time.Time { return time.Now().UTC() },
	}
}

func (s *Service) Authenticate(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
	if strings.TrimSpace(staffID) == "" {
		return StaffIdentity{}, ErrUnauthorized
	}
	identity, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}
	if err := platformauth.ValidateSessionIdentity(platformauth.StaffIdentity{
		ID:                    identity.ID,
		IsActive:              identity.IsActive,
		DeletedAt:             identity.DeletedAt,
		MustChangePassword:    identity.MustChangePassword,
		TempPasswordExpiresAt: identity.TempPasswordExpiresAt,
		SessionVersion:        identity.SessionVersion,
		Roles:                 identity.Roles,
	}, sessionVersion, s.now()); err != nil {
		if errors.Is(err, platformauth.ErrPasswordChangeRequired) {
			return StaffIdentity{}, ErrPasswordChangeRequired
		}
		return StaffIdentity{}, ErrUnauthorized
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

	created, err := s.store.Create(ctx, ev, tagIDs)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, created)
}

func (s *Service) GetByID(ctx context.Context, id string) (Event, error) {
	ev, err := s.store.GetByID(ctx, id)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev)
}

func (s *Service) GetPublicBySlug(ctx context.Context, slug string) (Event, error) {
	normalized := strings.TrimSpace(slug)
	if normalized == "" {
		return Event{}, ErrNotFound
	}
	ev, err := s.store.GetPublicBySlug(ctx, normalized)
	if err != nil {
		return Event{}, err
	}
	return s.hydrateOne(ctx, ev)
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
	hydrated, err := s.hydrateMany(ctx, items)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      hydrated,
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

	if slug := strings.TrimSpace(filter.CategorySlug); slug != "" {
		cat, err := s.taxonomy.GetEventCategoryBySlug(ctx, slug)
		if err != nil {
			if errors.Is(err, ErrNotFound) {
				return emptyListResult(filter.Page, filter.PageSize), nil
			}
			return ListResult{}, err
		}
		filter.CategoryID = &cat.ID
	}
	if slug := strings.TrimSpace(filter.TagSlug); slug != "" {
		tag, err := s.taxonomy.GetTagBySlug(ctx, slug)
		if err != nil {
			if errors.Is(err, ErrNotFound) {
				return emptyListResult(filter.Page, filter.PageSize), nil
			}
			return ListResult{}, err
		}
		filter.TagID = &tag.ID
	}

	items, total, err := s.store.ListPublic(ctx, filter)
	if err != nil {
		return ListResult{}, err
	}
	hydrated, err := s.hydrateMany(ctx, items)
	if err != nil {
		return ListResult{}, err
	}
	return ListResult{
		Items:      hydrated,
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
		v := trimOptionalString(input.Description.Value)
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

func (s *Service) validateCategory(ctx context.Context, categoryID *string, prevCategoryID *string) error {
	if categoryID == nil {
		return nil
	}
	cat, err := s.taxonomy.GetCategoryByID(ctx, *categoryID)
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
	tags, err := s.taxonomy.ListTagsByIDs(ctx, tagIDs)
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

func (s *Service) hydrateOne(ctx context.Context, ev Event) (Event, error) {
	items, err := s.hydrateMany(ctx, []Event{ev})
	if err != nil {
		return Event{}, err
	}
	return items[0], nil
}

func (s *Service) hydrateMany(ctx context.Context, items []Event) ([]Event, error) {
	if len(items) == 0 {
		return items, nil
	}
	catIDs := make([]string, 0)
	tagIDs := make([]string, 0)
	for _, ev := range items {
		if ev.CategoryID != nil {
			catIDs = append(catIDs, *ev.CategoryID)
		}
		tagIDs = append(tagIDs, ev.TagIDs...)
	}
	catIDs = dedupeStrings(catIDs)
	tagIDs = dedupeStrings(tagIDs)

	catMap := make(map[string]TaxonomyRef, len(catIDs))
	if len(catIDs) > 0 {
		cats, err := s.taxonomy.ListCategoriesByIDs(ctx, catIDs)
		if err != nil {
			return nil, err
		}
		for _, c := range cats {
			catMap[c.ID] = c
		}
	}

	tagMap := make(map[string]TaxonomyRef, len(tagIDs))
	if len(tagIDs) > 0 {
		tags, err := s.taxonomy.ListTagsByIDs(ctx, tagIDs)
		if err != nil {
			return nil, err
		}
		for _, t := range tags {
			tagMap[t.ID] = t
		}
	}

	out := make([]Event, len(items))
	for i, ev := range items {
		if ev.CategoryID != nil {
			if ref, ok := catMap[*ev.CategoryID]; ok {
				refCopy := ref
				ev.Category = &refCopy
			}
		}
		ev.Tags = make([]TaxonomyRef, 0, len(ev.TagIDs))
		for _, tid := range ev.TagIDs {
			if ref, ok := tagMap[tid]; ok {
				ev.Tags = append(ev.Tags, ref)
			}
		}
		slices.SortFunc(ev.Tags, func(a, b TaxonomyRef) int {
			if cmp := strings.Compare(a.Name, b.Name); cmp != 0 {
				return cmp
			}
			return strings.Compare(a.ID, b.ID)
		})
		out[i] = ev
	}
	return out, nil
}

func emptyListResult(page, pageSize int) ListResult {
	return ListResult{
		Items:      []Event{},
		Page:       page,
		PageSize:   pageSize,
		TotalItems: 0,
		TotalPages: 0,
	}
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
