package app

import (
	"context"
	"errors"
	"time"

	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/auth"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/taxonomyref"
)

type staffIdentityAdapter struct {
	repo *staff.Repository
}

func (a staffIdentityAdapter) GetByID(ctx context.Context, id string) (platformauth.StaffIdentity, error) {
	member, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, staff.ErrNotFound) {
			return platformauth.StaffIdentity{}, platformauth.ErrNotFound
		}
		return platformauth.StaffIdentity{}, err
	}
	return platformauth.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, nil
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

type taxonomyReaderAdapter struct {
	repo *taxonomy.Repository
}

func (a taxonomyReaderAdapter) GetCategoryByID(ctx context.Context, id string) (taxonomyref.CategoryInfo, error) {
	cat, err := a.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return taxonomyref.CategoryInfo{}, taxonomyref.ErrNotFound
		}
		return taxonomyref.CategoryInfo{}, err
	}
	return taxonomyref.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a taxonomyReaderAdapter) GetCategoryByContentTypeAndSlug(ctx context.Context, contentType string, slug string) (taxonomyref.CategoryInfo, error) {
	cat, err := a.repo.GetByContentTypeAndSlug(ctx, contentType, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrNotFound) {
			return taxonomyref.CategoryInfo{}, taxonomyref.ErrNotFound
		}
		return taxonomyref.CategoryInfo{}, err
	}
	return taxonomyref.CategoryInfo{
		ID:          cat.ID,
		ContentType: cat.ContentType,
		Name:        cat.Name,
		Slug:        cat.Slug,
		ArchivedAt:  cat.ArchivedAt,
	}, nil
}

func (a taxonomyReaderAdapter) ListCategoriesByIDs(ctx context.Context, ids []string) ([]taxonomyref.Ref, error) {
	cats, err := a.repo.ListByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]taxonomyref.Ref, 0, len(cats))
	for _, c := range cats {
		out = append(out, taxonomyref.Ref{
			ID:         c.ID,
			Name:       c.Name,
			Slug:       c.Slug,
			ArchivedAt: c.ArchivedAt,
		})
	}
	return out, nil
}

func (a taxonomyReaderAdapter) GetTagBySlug(ctx context.Context, slug string) (taxonomyref.Ref, error) {
	tag, err := a.repo.GetTagBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, taxonomy.ErrTagNotFound) {
			return taxonomyref.Ref{}, taxonomyref.ErrNotFound
		}
		return taxonomyref.Ref{}, err
	}
	return taxonomyref.Ref{
		ID:         tag.ID,
		Name:       tag.Name,
		Slug:       tag.Slug,
		ArchivedAt: tag.ArchivedAt,
	}, nil
}

func (a taxonomyReaderAdapter) ListTagsByIDs(ctx context.Context, ids []string) ([]taxonomyref.Ref, error) {
	tags, err := a.repo.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	out := make([]taxonomyref.Ref, 0, len(tags))
	for _, t := range tags {
		out = append(out, taxonomyref.Ref{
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
