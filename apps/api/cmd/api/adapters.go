package main

import (
	"context"
	"errors"
	"time"

	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/navigation"
	"gov-portal/api/internal/modules/settings"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/modules/uploads"
	platformauth "gov-portal/api/internal/platform/auth"
)

func toPlatformStaffIdentity(member staff.StaffMember) platformauth.StaffIdentity {
	return platformauth.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}
}

type staffReaderAdapter struct {
	repo *staff.Repository
}

func toAuthStaffRecord(member staff.StaffMember, err error) (auth.StaffRecord, error) {
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return auth.StaffRecord{}, auth.ErrNotFound
		}
		return auth.StaffRecord{}, err
	}
	return auth.StaffRecord{
		ID:                    member.ID,
		Email:                 member.Email,
		DisplayName:           member.DisplayName,
		PasswordHash:          member.PasswordHash,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
}

func (a staffReaderAdapter) GetByEmail(ctx context.Context, email string) (auth.StaffRecord, error) {
	member, err := a.repo.GetByEmail(ctx, email)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) GetByID(ctx context.Context, id string) (auth.StaffRecord, error) {
	member, err := a.repo.GetByID(ctx, id)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) ChangePassword(ctx context.Context, id string, expectedSessionVersion int, passwordHash string) (auth.StaffRecord, error) {
	member, err := a.repo.ChangePassword(ctx, id, expectedSessionVersion, passwordHash)
	return toAuthStaffRecord(member, err)
}

func (a staffReaderAdapter) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	return a.repo.UpdateLastLogin(ctx, id, at)
}

type taxonomyStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a taxonomyStaffAuthAdapter) GetByID(ctx context.Context, id string) (taxonomy.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return taxonomy.StaffIdentity{}, taxonomy.ErrNotFound
		}
		return taxonomy.StaffIdentity{}, err
	}
	return taxonomy.StaffIdentity(toPlatformStaffIdentity(member)), nil
}

type eventsStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a eventsStaffAuthAdapter) GetByID(ctx context.Context, id string) (events.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return events.StaffIdentity{}, events.ErrNotFound
		}
		return events.StaffIdentity{}, err
	}
	return events.StaffIdentity(toPlatformStaffIdentity(member)), nil
}

type eventsTaxonomyAdapter struct {
	repo *taxonomy.Repository
}

func (a eventsTaxonomyAdapter) GetCategoryByID(ctx context.Context, id string) (events.CategoryInfo, error) {
	cat, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return events.CategoryInfo{}, events.ErrNotFound
		}
		return events.CategoryInfo{}, err
	}
	return events.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) GetEventCategoryBySlug(ctx context.Context, slug string) (events.CategoryInfo, error) {
	cat, err := a.repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeEvent, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return events.CategoryInfo{}, events.ErrNotFound
		}
		return events.CategoryInfo{}, err
	}
	return events.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) ListCategoriesByIDs(ctx context.Context, ids []string) ([]events.TaxonomyRef, error) {
	cats, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.TaxonomyRef, 0, len(cats))
	for _, c := range cats {
		out = append(out, events.TaxonomyRef{
			ID:         c.ID,
			Name:       c.Name,
			Slug:       c.Slug,
			ArchivedAt: c.ArchivedAt,
		})
	}
	return out, nil
}

func (a eventsTaxonomyAdapter) GetTagBySlug(ctx context.Context, slug string) (events.TaxonomyRef, error) {
	tag, err := a.repo.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrTagNotFound) {
			return events.TaxonomyRef{}, events.ErrNotFound
		}
		return events.TaxonomyRef{}, err
	}
	return events.TaxonomyRef{
		ID:         tag.ID,
		Name:       tag.Name,
		Slug:       tag.Slug,
		ArchivedAt: tag.ArchivedAt,
	}, nil
}

func (a eventsTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]events.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, events.TaxonomyRef{
			ID:         t.ID,
			Name:       t.Name,
			Slug:       t.Slug,
			ArchivedAt: t.ArchivedAt,
		})
	}
	return out, nil
}

type eventsArticleAdapter struct {
	repo *articles.Repository
}

func (a eventsArticleAdapter) GetByID(ctx context.Context, id string) (events.ArticleInfo, error) {
	art, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, articles.ErrNotFound) {
			return events.ArticleInfo{}, events.ErrNotFound
		}
		return events.ArticleInfo{}, err
	}
	return events.ArticleInfo{
		ID:         art.ID,
		Slug:       art.Slug,
		Title:      art.Title,
		Status:     art.Status,
		ArchivedAt: art.ArchivedAt,
	}, nil
}

func (a eventsArticleAdapter) ListByIDs(ctx context.Context, ids []string) ([]events.ArticleInfo, error) {
	arts, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]events.ArticleInfo, 0, len(arts))
	for _, art := range arts {
		out = append(out, events.ArticleInfo{
			ID:         art.ID,
			Slug:       art.Slug,
			Title:      art.Title,
			Status:     art.Status,
			ArchivedAt: art.ArchivedAt,
		})
	}
	return out, nil
}

type articlesStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a articlesStaffAuthAdapter) GetByID(ctx context.Context, id string) (articles.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return articles.StaffIdentity{}, articles.ErrNotFound
		}
		return articles.StaffIdentity{}, err
	}
	return articles.StaffIdentity(toPlatformStaffIdentity(member)), nil
}

type articlesTaxonomyAdapter struct {
	repo *taxonomy.Repository
}

func (a articlesTaxonomyAdapter) GetCategoryByID(ctx context.Context, id string) (articles.CategoryInfo, error) {
	cat, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return articles.CategoryInfo{}, articles.ErrNotFound
		}
		return articles.CategoryInfo{}, err
	}
	return articles.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) GetArticleCategoryBySlug(ctx context.Context, slug string) (articles.CategoryInfo, error) {
	cat, err := a.repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeArticle, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return articles.CategoryInfo{}, articles.ErrNotFound
		}
		return articles.CategoryInfo{}, err
	}
	return articles.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) ListCategoriesByIDs(ctx context.Context, ids []string) ([]articles.TaxonomyRef, error) {
	cats, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.TaxonomyRef, 0, len(cats))
	for _, c := range cats {
		out = append(out, articles.TaxonomyRef{
			ID:         c.ID,
			Name:       c.Name,
			Slug:       c.Slug,
			ArchivedAt: c.ArchivedAt,
		})
	}
	return out, nil
}

func (a articlesTaxonomyAdapter) GetTagBySlug(ctx context.Context, slug string) (articles.TaxonomyRef, error) {
	tag, err := a.repo.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrTagNotFound) {
			return articles.TaxonomyRef{}, articles.ErrNotFound
		}
		return articles.TaxonomyRef{}, err
	}
	return articles.TaxonomyRef{
		ID:         tag.ID,
		Name:       tag.Name,
		Slug:       tag.Slug,
		ArchivedAt: tag.ArchivedAt,
	}, nil
}

func (a articlesTaxonomyAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]articles.TaxonomyRef, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.TaxonomyRef, 0, len(tags))
	for _, t := range tags {
		out = append(out, articles.TaxonomyRef{
			ID:         t.ID,
			Name:       t.Name,
			Slug:       t.Slug,
			ArchivedAt: t.ArchivedAt,
		})
	}
	return out, nil
}

type compositeUsageChecker struct {
	checkers []taxonomy.UsageChecker
}

func (c compositeUsageChecker) CountByCategoryID(ctx context.Context, categoryID string) (int64, error) {
	var total int64
	for _, ch := range c.checkers {
		n, err := ch.CountByCategoryID(ctx, categoryID)
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func (c compositeUsageChecker) CountByCategoryIDs(ctx context.Context, categoryIDs []string) (map[string]int64, error) {
	total := make(map[string]int64, len(categoryIDs))
	for _, ch := range c.checkers {
		counts, err := ch.CountByCategoryIDs(ctx, categoryIDs)
		if err != nil {
			return nil, err
		}
		for id, n := range counts {
			total[id] += n
		}
	}
	return total, nil
}

func (c compositeUsageChecker) CountByTagID(ctx context.Context, tagID string) (int64, error) {
	var total int64
	for _, ch := range c.checkers {
		n, err := ch.CountByTagID(ctx, tagID)
		if err != nil {
			return 0, err
		}
		total += n
	}
	return total, nil
}

func (c compositeUsageChecker) CountByTagIDs(ctx context.Context, tagIDs []string) (map[string]int64, error) {
	total := make(map[string]int64, len(tagIDs))
	for _, ch := range c.checkers {
		counts, err := ch.CountByTagIDs(ctx, tagIDs)
		if err != nil {
			return nil, err
		}
		for id, n := range counts {
			total[id] += n
		}
	}
	return total, nil
}

type settingsStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a settingsStaffAuthAdapter) GetByID(ctx context.Context, id string) (settings.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return settings.StaffIdentity{}, settings.ErrNotFound
		}
		return settings.StaffIdentity{}, err
	}
	return toPlatformStaffIdentity(member), nil
}

type navigationStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a navigationStaffAuthAdapter) GetByID(ctx context.Context, id string) (navigation.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return navigation.StaffIdentity{}, navigation.ErrNotFound
		}
		return navigation.StaffIdentity{}, err
	}
	return toPlatformStaffIdentity(member), nil
}

type uploadsStaffAuthAdapter struct {
	repo *staff.Repository
}

func (a uploadsStaffAuthAdapter) GetByID(ctx context.Context, id string) (uploads.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return uploads.StaffIdentity{}, uploads.ErrNotFound
		}
		return uploads.StaffIdentity{}, err
	}
	return uploads.StaffIdentity(toPlatformStaffIdentity(member)), nil
}

type articlesEventReaderAdapter struct {
	service *events.Service
}

func (a articlesEventReaderAdapter) ListPublicByIDs(ctx context.Context, ids []string) ([]articles.EmbeddedEvent, error) {
	items, err := a.service.ListPublicByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]articles.EmbeddedEvent, 0, len(items))
	for _, ev := range items {
		rundown := make([]articles.EventRundownItem, 0, len(ev.Rundown))
		for _, item := range ev.Rundown {
			rundown = append(rundown, articles.EventRundownItem{
				Time:    item.Time,
				Title:   item.Title,
				Speaker: item.Speaker,
				Note:    item.Note,
			})
		}
		speakers := make([]articles.EventSpeaker, 0, len(ev.Speakers))
		for _, item := range ev.Speakers {
			speakers = append(speakers, articles.EventSpeaker{
				Name:        item.Name,
				Role:        item.Role,
				Institution: item.Institution,
			})
		}
		tags := make([]articles.TaxonomyRef, 0, len(ev.Tags))
		for _, t := range ev.Tags {
			tags = append(tags, articles.TaxonomyRef{
				ID:         t.ID,
				Name:       t.Name,
				Slug:       t.Slug,
				ArchivedAt: t.ArchivedAt,
			})
		}
		embedded := articles.EmbeddedEvent{
			ID:                 ev.ID,
			Title:              ev.Title,
			Slug:               ev.Slug,
			Summary:            ev.Summary,
			Description:        ev.Description,
			StartsAt:           ev.StartsAt,
			EndsAt:             ev.EndsAt,
			IsAllDay:           ev.IsAllDay,
			Timezone:           ev.Timezone,
			AttendanceMode:     ev.AttendanceMode,
			VenueName:          ev.VenueName,
			VenueAddress:       ev.VenueAddress,
			OnlineUrl:          ev.OnlineUrl,
			Organizer:          ev.Organizer,
			CoverImageUrl:      ev.CoverImageUrl,
			ContactInfo:        ev.ContactInfo,
			RegistrationUrl:    ev.RegistrationUrl,
			Featured:           ev.Featured,
			FeeLabel:           ev.FeeLabel,
			Regency:            ev.Regency,
			ImageAlt:           ev.ImageAlt,
			Capacity:           ev.Capacity,
			RegisteredCount:    ev.RegisteredCount,
			Rundown:            rundown,
			Speakers:           speakers,
			Requirements:       ev.Requirements,
			Benefits:           ev.Benefits,
			RelatedArticleID:   ev.RelatedArticleID,
			CategoryID:         ev.CategoryID,
			Tags:               tags,
			Status:             ev.Status,
			PublishedAt:        ev.PublishedAt,
			CancelledAt:        ev.CancelledAt,
			CancellationReason: ev.CancellationReason,
			ArchivedAt:         ev.ArchivedAt,
			CreatedBy:          ev.CreatedBy,
			UpdatedBy:          ev.UpdatedBy,
			CreatedAt:          ev.CreatedAt,
			UpdatedAt:          ev.UpdatedAt,
		}
		if ev.Category != nil {
			catCopy := articles.TaxonomyRef{
				ID:         ev.Category.ID,
				Name:       ev.Category.Name,
				Slug:       ev.Category.Slug,
				ArchivedAt: ev.Category.ArchivedAt,
			}
			embedded.Category = &catCopy
		}
		if ev.RelatedArticle != nil {
			embedded.RelatedArticle = &articles.EventRelatedArticleRef{
				ID:    ev.RelatedArticle.ID,
				Slug:  ev.RelatedArticle.Slug,
				Title: ev.RelatedArticle.Title,
			}
		}
		out = append(out, embedded)
	}
	return out, nil
}
