package events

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
	StatusCancelled = "cancelled"

	AttendanceInPerson = "in_person"
	AttendanceOnline   = "online"
	AttendanceHybrid   = "hybrid"

	TimeframeUpcoming = "upcoming"
	TimeframePast     = "past"
	TimeframeAll      = "all"

	DefaultTimezone = "Asia/Makassar"
	DefaultPage     = 1
	DefaultPageSize = 10
	MaxPageSize     = 100

	articleStatusPublished = "published"
)

var (
	ErrNotFound               = errors.New("event not found")
	ErrSlugTaken              = errors.New("event slug is already in use")
	ErrRegisteredCountBounds  = errors.New("registered count must be between 0 and capacity")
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

type RundownItem struct {
	Time    string  `json:"time"`
	Title   string  `json:"title"`
	Speaker *string `json:"speaker,omitempty"`
	Note    *string `json:"note,omitempty"`
}

type Speaker struct {
	Name        string `json:"name"`
	Role        string `json:"role"`
	Institution string `json:"institution"`
}

type ArticleRef struct {
	ID    string
	Slug  string
	Title string
}

type ArticleInfo struct {
	ID         string
	Slug       string
	Title      string
	Status     string
	ArchivedAt *time.Time
}

func (a ArticleInfo) IsPublic() bool {
	return a.Status == articleStatusPublished && a.ArchivedAt == nil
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

type Event struct {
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
	Rundown            []RundownItem
	Speakers           []Speaker
	Requirements       []string
	Benefits           []string
	RelatedArticleID   *string
	RelatedArticle     *ArticleRef
	CategoryID         *string
	Category           *TaxonomyRef
	TagIDs             []string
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

type AdminListFilter struct {
	Search         string
	Status         string
	CategoryID     *string
	AttendanceMode string
	Archived       bool
	Page           int
	PageSize       int
}

type PublicListFilter struct {
	Search         string
	CategorySlug   string
	CategoryID     *string
	TagSlug        string
	TagID          *string
	AttendanceMode string
	Timeframe      string
	Page           int
	PageSize       int
}

type ListResult struct {
	Items      []Event
	Page       int
	PageSize   int
	TotalItems int64
	TotalPages int
}

type CreateInput struct {
	Title              string
	Slug               *string
	Summary            *string
	Description        *string
	StartsAt           time.Time
	EndsAt             *time.Time
	IsAllDay           bool
	Timezone           *string
	AttendanceMode     *string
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
	RegisteredCount    *int32
	Rundown            []RundownItem
	Speakers           []Speaker
	Requirements       []string
	Benefits           []string
	RelatedArticleID   *string
	CategoryID         *string
	TagIDs             []string
	Status             *string
	CancellationReason *string
	ActorID            string
}

type OptionalString struct {
	Set   bool
	Value *string
}

type OptionalTime struct {
	Set   bool
	Value *time.Time
}

type OptionalInt32 struct {
	Set   bool
	Value *int32
}

type UpdateInput struct {
	ID                 string
	Title              OptionalString
	Slug               OptionalString
	Summary            OptionalString
	Description        OptionalString
	StartsAt           OptionalTime
	EndsAt             OptionalTime
	IsAllDay           *bool
	Timezone           OptionalString
	AttendanceMode     *string
	VenueName          OptionalString
	VenueAddress       OptionalString
	OnlineUrl          OptionalString
	Organizer          OptionalString
	CoverImageUrl      OptionalString
	ContactInfo        OptionalString
	RegistrationUrl    OptionalString
	Featured           *bool
	FeeLabel           OptionalString
	Regency            OptionalString
	ImageAlt           OptionalString
	Capacity           OptionalInt32
	RegisteredCount    *int32
	RundownSet         bool
	Rundown            []RundownItem
	SpeakersSet        bool
	Speakers           []Speaker
	RequirementsSet    bool
	Requirements       []string
	BenefitsSet        bool
	Benefits           []string
	RelatedArticleID   OptionalString
	CategoryID         OptionalString
	TagIDsSet          bool
	TagIDs             []string
	Status             *string
	CancellationReason OptionalString
	ActorID            string
}

type UpdatePatch struct {
	ID                 string
	Title              OptionalString
	Slug               OptionalString
	Summary            OptionalString
	Description        OptionalString
	StartsAt           OptionalTime
	EndsAt             OptionalTime
	IsAllDay           *bool
	Timezone           OptionalString
	AttendanceMode     *string
	VenueName          OptionalString
	VenueAddress       OptionalString
	OnlineUrl          OptionalString
	Organizer          OptionalString
	CoverImageUrl      OptionalString
	ContactInfo        OptionalString
	RegistrationUrl    OptionalString
	Featured           *bool
	FeeLabel           OptionalString
	Regency            OptionalString
	ImageAlt           OptionalString
	Capacity           OptionalInt32
	RegisteredCount    *int32
	RundownSet         bool
	Rundown            []RundownItem
	SpeakersSet        bool
	Speakers           []Speaker
	RequirementsSet    bool
	Requirements       []string
	BenefitsSet        bool
	Benefits           []string
	RelatedArticleID   OptionalString
	CategoryID         OptionalString
	Status             *string
	PublishedAt        OptionalTime
	CancelledAt        OptionalTime
	CancellationReason OptionalString
	UpdatedBy          *string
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

func (s StaffIdentity) CanManageEvents() bool {
	return s.HasRole(RoleAdministrator) || s.HasRole(RoleEditor)
}

type StaffAuthenticator interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

type TaxonomyReader interface {
	GetCategoryByID(ctx context.Context, id string) (CategoryInfo, error)
	GetEventCategoryBySlug(ctx context.Context, slug string) (CategoryInfo, error)
	ListCategoriesByIDs(ctx context.Context, ids []string) ([]TaxonomyRef, error)
	GetTagBySlug(ctx context.Context, slug string) (TaxonomyRef, error)
	ListTagsByIDs(ctx context.Context, ids []string) ([]TaxonomyRef, error)
}

type ArticleReader interface {
	GetByID(ctx context.Context, id string) (ArticleInfo, error)
	ListByIDs(ctx context.Context, ids []string) ([]ArticleInfo, error)
}

type Store interface {
	Create(ctx context.Context, event Event, tagIDs []string) (Event, error)
	GetByID(ctx context.Context, id string) (Event, error)
	GetPublicBySlug(ctx context.Context, slug string) (Event, error)
	ListAdmin(ctx context.Context, filter AdminListFilter) ([]Event, int64, error)
	ListPublic(ctx context.Context, filter PublicListFilter) ([]Event, int64, error)
	ListPublicByIDs(ctx context.Context, ids []string) ([]Event, error)
	Update(ctx context.Context, patch UpdatePatch, replaceTags bool, tagIDs []string) (Event, error)
	AdjustRegisteredCount(ctx context.Context, id string, delta int32, actorID string) (Event, error)
	Archive(ctx context.Context, id string, actorID string) (Event, error)
	Restore(ctx context.Context, id string, actorID string) (Event, error)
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
	return status == StatusDraft || status == StatusPublished || status == StatusCancelled
}

func IsValidAttendanceMode(mode string) bool {
	return mode == AttendanceInPerson || mode == AttendanceOnline || mode == AttendanceHybrid
}

func IsValidTimeframe(tf string) bool {
	return tf == TimeframeUpcoming || tf == TimeframePast || tf == TimeframeAll
}

func validateTimezone(tz string) error {
	if _, err := time.LoadLocation(tz); err != nil {
		return ValidationError{Detail: "timezone must be a valid IANA timezone name."}
	}
	return nil
}

func validateHTTPURL(fieldName string, raw *string) error {
	if raw == nil || strings.TrimSpace(*raw) == "" {
		return nil
	}
	u, err := url.Parse(strings.TrimSpace(*raw))
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return ValidationError{Detail: fieldName + " must be a valid http:// or https:// URL."}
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

func validateSeatCounts(capacity *int32, registered int32) error {
	if capacity != nil && *capacity < 0 {
		return ValidationError{Detail: "capacity must be greater than or equal to 0."}
	}
	if registered < 0 {
		return ValidationError{Detail: "registeredCount must be greater than or equal to 0."}
	}
	if capacity != nil && registered > *capacity {
		return ValidationError{Detail: "registeredCount must not exceed capacity."}
	}
	return nil
}

func normalizeAndValidateRundown(items []RundownItem) ([]RundownItem, error) {
	if len(items) == 0 {
		return []RundownItem{}, nil
	}
	out := make([]RundownItem, 0, len(items))
	for _, item := range items {
		t := strings.TrimSpace(item.Time)
		if t == "" {
			return nil, ValidationError{Detail: "rundown item time is required."}
		}
		title := strings.TrimSpace(item.Title)
		if title == "" {
			return nil, ValidationError{Detail: "rundown item title is required."}
		}
		out = append(out, RundownItem{
			Time:    t,
			Title:   title,
			Speaker: trimOptionalString(item.Speaker),
			Note:    trimOptionalString(item.Note),
		})
	}
	return out, nil
}

func normalizeAndValidateSpeakers(items []Speaker) ([]Speaker, error) {
	if len(items) == 0 {
		return []Speaker{}, nil
	}
	out := make([]Speaker, 0, len(items))
	for _, item := range items {
		name := strings.TrimSpace(item.Name)
		if name == "" {
			return nil, ValidationError{Detail: "speaker name is required."}
		}
		role := strings.TrimSpace(item.Role)
		if role == "" {
			return nil, ValidationError{Detail: "speaker role is required."}
		}
		institution := strings.TrimSpace(item.Institution)
		if institution == "" {
			return nil, ValidationError{Detail: "speaker institution is required."}
		}
		out = append(out, Speaker{
			Name:        name,
			Role:        role,
			Institution: institution,
		})
	}
	return out, nil
}

func normalizeStringList(items []string) []string {
	if len(items) == 0 {
		return []string{}
	}
	out := make([]string, 0, len(items))
	for _, raw := range items {
		trimmed := strings.TrimSpace(raw)
		if trimmed == "" {
			continue
		}
		out = append(out, trimmed)
	}
	return out
}
