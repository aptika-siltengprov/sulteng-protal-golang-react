package navigation

import (
	"context"
	"errors"
	"fmt"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

const (
	roleAdministrator = "administrator"
	MaxTopLevelMenus  = 30
)

type StaffIdentity = platformauth.StaffIdentity

var (
	ErrNotFound               = errors.New("not found")
	ErrConflict               = errors.New("conflict")
	ErrUnauthorized           = platformauth.ErrUnauthorized
	ErrPasswordChangeRequired = platformauth.ErrPasswordChangeRequired
	ErrForbidden              = errors.New("forbidden")
)

type ValidationError struct {
	Message string
}

func (e *ValidationError) Error() string {
	return e.Message
}

func invalid(format string, args ...any) error {
	return &ValidationError{Message: fmt.Sprintf(format, args...)}
}

type NavVariantID string

const (
	VariantPriorityRail   NavVariantID = "priority-rail"
	VariantEditorialIndex NavVariantID = "editorial-index"
)

type NavMenuType string

const (
	MenuTypeLink     NavMenuType = "link"
	MenuTypeDropdown NavMenuType = "dropdown"
	MenuTypeMega     NavMenuType = "mega"
)

type NavCta struct {
	Label   string `json:"label"`
	Href    string `json:"href"`
	Visible bool   `json:"visible"`
}

type NavNestedChild struct {
	ID          string `json:"id"`
	Label       string `json:"label"`
	Href        string `json:"href"`
	HasChildren bool   `json:"-"`
}

type NavSubItem struct {
	ID          string           `json:"id"`
	Label       string           `json:"label"`
	Href        string           `json:"href"`
	Description *string          `json:"description,omitempty"`
	Badge       *string          `json:"badge,omitempty"`
	Children    []NavNestedChild `json:"children,omitempty"`
}

type NavMegaColumn struct {
	ID    string       `json:"id"`
	Title string       `json:"title"`
	Items []NavSubItem `json:"items"`
}

type NavSpotlight struct {
	Kicker      string `json:"kicker"`
	Title       string `json:"title"`
	Description string `json:"description"`
	CtaLabel    string `json:"ctaLabel"`
	Href        string `json:"href"`
}

type NavMenuItem struct {
	ID          string          `json:"id"`
	Label       string          `json:"label"`
	Href        string          `json:"href"`
	Type        NavMenuType     `json:"type"`
	Visible     bool            `json:"visible"`
	Description *string         `json:"description,omitempty"`
	Items       []NavSubItem    `json:"items,omitempty"`
	Columns     []NavMegaColumn `json:"columns,omitempty"`
	Spotlight   *NavSpotlight   `json:"spotlight,omitempty"`
}

type Actor struct {
	ID          string
	DisplayName string
}

type PortalNavigation struct {
	Variant   NavVariantID
	Cta       NavCta
	Menus     []NavMenuItem
	Version   int32
	UpdatedAt time.Time
	UpdatedBy *Actor
}

type UpdateInput struct {
	Variant NavVariantID
	Cta     NavCta
	Menus   []NavMenuItem
	Version int32
}

type Repository interface {
	Get(ctx context.Context) (PortalNavigation, error)
	Update(ctx context.Context, input UpdateInput, updatedBy string) (PortalNavigation, error)
}

type StaffReader interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

func CanManagePortalNavigation(identity StaffIdentity) bool {
	return identity.HasRole(roleAdministrator)
}
