package taxonomy

import (
	"context"
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode"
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

type StaffIdentity struct {
	ID                    string
	IsActive              bool
	DeletedAt             *time.Time
	MustChangePassword    bool
	TempPasswordExpiresAt *time.Time
	SessionVersion        int
	Roles                 []string
}

func (s StaffIdentity) HasRole(role string) bool {
	return slices.Contains(s.Roles, role)
}

func (s StaffIdentity) CanManageTaxonomy() bool {
	return s.HasRole(RoleAdministrator) || s.HasRole(RoleOperator)
}

type StaffAuthenticator interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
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

var (
	slugSeparatorRe = regexp.MustCompile(`[_\-]+`)
	slugInvalidRe   = regexp.MustCompile(`[^a-z0-9\-]+`)
	multiHyphenRe   = regexp.MustCompile(`-+`)
)

func NormalizeSlug(raw string) string {
	s := strings.Map(func(r rune) rune {
		if unicode.IsSpace(r) || unicode.Is(unicode.Z, r) {
			return '-'
		}
		return r
	}, strings.ToLower(strings.TrimSpace(raw)))
	s = slugSeparatorRe.ReplaceAllString(s, "-")
	s = slugInvalidRe.ReplaceAllString(s, "")
	s = multiHyphenRe.ReplaceAllString(s, "-")
	return strings.Trim(s, "-")
}

func IsValidContentType(contentType string) bool {
	return contentType == ContentTypeArticle || contentType == ContentTypeEvent
}
