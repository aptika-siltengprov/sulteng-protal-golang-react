package articles

import (
	"context"
	"errors"
	"strings"
	"time"

	"gov-portal/api/internal/platform/content"
	"gov-portal/api/internal/platform/taxonomyref"
)

const (
	RoleAdministrator = "administrator"
	RoleEditor        = "editor"

	StatusDraft     = "draft"
	StatusPublished = "published"

	DefaultPage          = 1
	DefaultPageSize      = 10
	MaxPageSize          = 100
	RelatedArticlesLimit = 4
)

var (
	ErrNotFound               = errors.New("article not found")
	ErrSlugTaken              = errors.New("article slug is already in use")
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

type Article struct {
	ID             string
	Title          string
	Slug           string
	Excerpt        *string
	Body           *string
	CoverImageUrl  *string
	CoverImageAlt  *string
	PublishingUnit *string
	Featured       bool
	Blocks         []Block
	CategoryID     *string
	Category       *taxonomyref.Ref
	TagIDs         []string
	Tags           []taxonomyref.Ref
	Status         string
	PublishedAt    *time.Time
	ArchivedAt     *time.Time
	CreatedBy      *string
	UpdatedBy      *string
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

type AdminListFilter struct {
	Search     string
	Status     string
	CategoryID *string
	Archived   bool
	Page       int
	PageSize   int
}

type PublicListFilter struct {
	Search       string
	CategorySlug string
	CategoryID   *string
	TagSlug      string
	TagID        *string
	Page         int
	PageSize     int
}

type ListResult struct {
	Items      []Article
	Page       int
	PageSize   int
	TotalItems int64
	TotalPages int
}

type PublicArticleDetail struct {
	Article          Article
	EmbeddedEventIDs []string
	RelatedArticles  []Article
	PrevArticle      *Article
	NextArticle      *Article
}

type CreateInput struct {
	Title          string
	Slug           *string
	Excerpt        *string
	Body           *string
	CoverImageUrl  *string
	CoverImageAlt  *string
	PublishingUnit *string
	Featured       *bool
	Blocks         []Block
	CategoryID     *string
	TagIDs         []string
	Status         *string
	ActorID        string
}

type OptionalString struct {
	Set   bool
	Value *string
}

type OptionalTime struct {
	Set   bool
	Value *time.Time
}

type UpdateInput struct {
	ID             string
	Title          OptionalString
	Slug           OptionalString
	Excerpt        OptionalString
	Body           OptionalString
	CoverImageUrl  OptionalString
	CoverImageAlt  OptionalString
	PublishingUnit OptionalString
	Featured       *bool
	BlocksSet      bool
	Blocks         []Block
	CategoryID     OptionalString
	TagIDsSet      bool
	TagIDs         []string
	Status         *string
	ActorID        string
}

type UpdatePatch struct {
	ID             string
	Title          OptionalString
	Slug           OptionalString
	Excerpt        OptionalString
	Body           OptionalString
	CoverImageUrl  OptionalString
	CoverImageAlt  OptionalString
	PublishingUnit OptionalString
	Featured       *bool
	BlocksSet      bool
	Blocks         []Block
	CategoryID     OptionalString
	Status         *string
	PublishedAt    OptionalTime
	UpdatedBy      *string
}

type Store interface {
	Create(ctx context.Context, article Article, tagIDs []string) (Article, error)
	GetByID(ctx context.Context, id string) (Article, error)
	GetPublicBySlug(ctx context.Context, slug string) (Article, error)
	ListAdmin(ctx context.Context, filter AdminListFilter) ([]Article, int64, error)
	ListPublic(ctx context.Context, filter PublicListFilter) ([]Article, int64, error)
	ListRelatedPublic(ctx context.Context, excludeID string, categoryID *string, limit int) ([]Article, error)
	GetPrevPublic(ctx context.Context, publishedAt time.Time, articleID string) (*Article, error)
	GetNextPublic(ctx context.Context, publishedAt time.Time, articleID string) (*Article, error)
	Update(ctx context.Context, patch UpdatePatch, replaceTags bool, tagIDs []string) (Article, error)
	Archive(ctx context.Context, id string, actorID string) (Article, error)
	Restore(ctx context.Context, id string, actorID string) (Article, error)
}

func NormalizeSlug(raw string) string {
	return content.NormalizeSlug(raw)
}

func IsValidStatus(status string) bool {
	return status == StatusDraft || status == StatusPublished
}

func isSafeUploadPath(raw string) bool {
	return content.IsSafeUploadPath(raw)
}

func validateAssetURL(fieldName string, raw *string) error {
	if err := content.ValidateAssetURL(fieldName, raw); err != nil {
		return ValidationError{Detail: err.Error()}
	}
	return nil
}

func trimOptionalString(raw *string) *string {
	if raw == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
