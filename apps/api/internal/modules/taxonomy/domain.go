package taxonomy

import (
	"context"
	"errors"
	"time"

	"gov-portal/api/internal/platform/content"
)

const (
	RoleAdministrator = "administrator"
	RoleOperator      = "operator"
	RoleEditor        = "editor"

	ContentTypeArticle = "article"
	ContentTypeEvent   = "event"

	StatusActive   = "active"
	StatusArchived = "archived"
	StatusAll      = "all"
)

var (
	ErrNotFound               = errors.New("category not found")
	ErrSlugTaken              = errors.New("category slug is already in use for this content type")
	ErrCategoryInUse          = errors.New("category is in use and cannot be deleted")
	ErrUnauthorized           = errors.New("unauthorized")
	ErrForbidden              = errors.New("forbidden")
	ErrPasswordChangeRequired = errors.New("password change required before accessing this resource")
)

type ValidationError struct {
	Detail string
}

func (e ValidationError) Error() string {
	return e.Detail
}

type Category struct {
	ID          string
	ContentType string
	Name        string
	Slug        string
	Description *string
	ArchivedAt  *time.Time
	UsageCount  int64
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

func (c Category) Status() string {
	if c.ArchivedAt != nil {
		return StatusArchived
	}
	return StatusActive
}

type ListFilter struct {
	ContentType string
	Status      string
	Search      string
}

type CreateInput struct {
	ContentType string
	Name        string
	Slug        *string
	Description *string
}

type UpdateInput struct {
	ID          string
	ContentType *string
	Name        *string
	Slug        *string
	Description *string
	HasDesc     bool
}

type UsageChecker interface {
	CountByCategoryID(ctx context.Context, categoryID string) (int64, error)
	CountByCategoryIDs(ctx context.Context, categoryIDs []string) (map[string]int64, error)
	CountByTagID(ctx context.Context, tagID string) (int64, error)
	CountByTagIDs(ctx context.Context, tagIDs []string) (map[string]int64, error)
}

type ZeroUsageChecker struct{}

func (ZeroUsageChecker) CountByCategoryID(context.Context, string) (int64, error) {
	return 0, nil
}

func (ZeroUsageChecker) CountByCategoryIDs(context.Context, []string) (map[string]int64, error) {
	return map[string]int64{}, nil
}

func (ZeroUsageChecker) CountByTagID(context.Context, string) (int64, error) {
	return 0, nil
}

func (ZeroUsageChecker) CountByTagIDs(context.Context, []string) (map[string]int64, error) {
	return map[string]int64{}, nil
}

type Store interface {
	Create(ctx context.Context, category Category) (Category, error)
	GetByID(ctx context.Context, id string) (Category, error)
	GetByContentTypeAndSlug(ctx context.Context, contentType, slug string) (Category, error)
	List(ctx context.Context, filter ListFilter) ([]Category, error)
	Update(ctx context.Context, input UpdateInput) (Category, error)
	Archive(ctx context.Context, id string) (Category, error)
	Restore(ctx context.Context, id string) (Category, error)
	Delete(ctx context.Context, id string) error

	CreateTag(ctx context.Context, tag Tag) (Tag, error)
	GetTagByID(ctx context.Context, id string) (Tag, error)
	GetTagBySlug(ctx context.Context, slug string) (Tag, error)
	ListTags(ctx context.Context, filter TagListFilter) ([]Tag, error)
	UpdateTag(ctx context.Context, input UpdateTagInput) (Tag, error)
	ArchiveTag(ctx context.Context, id string) (Tag, error)
	RestoreTag(ctx context.Context, id string) (Tag, error)
	DeleteTag(ctx context.Context, id string) error
}

func NormalizeSlug(raw string) string {
	return content.NormalizeSlug(raw)
}

func IsValidContentType(contentType string) bool {
	return contentType == ContentTypeArticle || contentType == ContentTypeEvent
}
