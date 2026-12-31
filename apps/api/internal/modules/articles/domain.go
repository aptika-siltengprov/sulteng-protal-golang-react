package articles

import (
	"context"
	"errors"
	"net/url"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode"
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

type TaxonomyRef struct {
	ID         string
	Name       string
	Slug       string
	ArchivedAt *time.Time
}

func (r TaxonomyRef) Status() string {
	if r.ArchivedAt != nil {
		return "archived"
	}
	return "active"
}

type CategoryInfo struct {
	ID          string
	ContentType string
	Name        string
	Slug        string
	ArchivedAt  *time.Time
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
	Category       *TaxonomyRef
	TagIDs         []string
	Tags           []TaxonomyRef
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

type EventRundownItem struct {
	Time    string
	Title   string
	Speaker *string
	Note    *string
}

type EventSpeaker struct {
	Name        string
	Role        string
	Institution string
}

type EventRelatedArticleRef struct {
	ID    string
	Slug  string
	Title string
}

type EmbeddedEvent struct {
	ID                 string
	Title              string
	Slug               string
	Summary            *string
	Description        *string
	StartsAt           time.Time
	EndsAt             *time.Time
	IsAllDay           bool
	Timezone           string
	AttendanceMode     string
	VenueName          *string
	VenueAddress       *string
	OnlineUrl          *string
	Organizer          *string
	CoverImageUrl      *string
	ContactInfo        *string
	RegistrationUrl    *string
	Featured           bool
	FeeLabel           *string
	Regency            *string
	ImageAlt           *string
	Capacity           *int32
	RegisteredCount    int32
	Rundown            []EventRundownItem
	Speakers           []EventSpeaker
	Requirements       []string
	Benefits           []string
	RelatedArticleID   *string
	RelatedArticle     *EventRelatedArticleRef
	CategoryID         *string
	Category           *TaxonomyRef
	Tags               []TaxonomyRef
	Status             string
	PublishedAt        *time.Time
	CancelledAt        *time.Time
	CancellationReason *string
	ArchivedAt         *time.Time
	CreatedBy          *string
	UpdatedBy          *string
	CreatedAt          time.Time
	UpdatedAt          time.Time
}

type PublicArticleDetail struct {
	Article         Article
	EmbeddedEvents  []EmbeddedEvent
	RelatedArticles []Article
	PrevArticle     *Article
	NextArticle     *Article
}

type PublicEventReader interface {
	ListPublicByIDs(ctx context.Context, ids []string) ([]EmbeddedEvent, error)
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

func (s StaffIdentity) CanManageArticles() bool {
	return s.HasRole(RoleAdministrator) || s.HasRole(RoleEditor)
}

type StaffAuthenticator interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

type TaxonomyReader interface {
	GetCategoryByID(ctx context.Context, id string) (CategoryInfo, error)
	GetArticleCategoryBySlug(ctx context.Context, slug string) (CategoryInfo, error)
	ListCategoriesByIDs(ctx context.Context, ids []string) ([]TaxonomyRef, error)
	GetTagBySlug(ctx context.Context, slug string) (TaxonomyRef, error)
	ListTagsByIDs(ctx context.Context, ids []string) ([]TaxonomyRef, error)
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

func IsValidStatus(status string) bool {
	return status == StatusDraft || status == StatusPublished
}

func isSafeUploadPath(raw string) bool {
	if !strings.HasPrefix(raw, "/uploads/") || len(raw) <= len("/uploads/") {
		return false
	}
	if strings.Contains(raw, "..") || strings.Contains(raw, `\`) || strings.ContainsAny(raw, "\r\n\t ") {
		return false
	}
	return true
}

func validateAssetURL(fieldName string, raw *string) error {
	if raw == nil || strings.TrimSpace(*raw) == "" {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if isSafeUploadPath(trimmed) {
		return nil
	}
	u, err := url.Parse(trimmed)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return ValidationError{Detail: fieldName + " must be a valid http://, https://, or /uploads/ URL."}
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
