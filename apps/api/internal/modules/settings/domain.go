package settings

import (
	"context"
	"errors"
	"fmt"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

const (
	MaxHotlines         = 10
	MaxTopBarHotlines   = 3
	MaxSocialLinks      = 10
	minWhatsappDigits   = 8
	maxWhatsappDigits   = 15
	roleAdministrator   = "administrator"
	maxShortFieldLen    = 120
	maxMediumFieldLen   = 240
	maxLongFieldLen     = 500
	maxPhoneFieldLen    = 60
	maxHotlineNumberLen = 40
	maxHotlineLabelLen  = 100
	maxHotlineShortLen  = 40
	maxHotlineNoteLen   = 200
	maxSocialLabelLen   = 80
	maxItemIDLen        = 64
	maxEmailLen         = 254
	maxAgencyNameLen    = 200
	maxOfficeNameLen    = 160
	maxOfficeAddressLen = 300
	maxServiceHoursLen  = 160
	maxTrustNoteLen     = 200
	maxStandardsNoteLen = 240
	maxURLLen           = 500
)

type StaffIdentity = platformauth.StaffIdentity

var (
	ErrNotFound               = errors.New("not found")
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

type SocialPlatform string

const (
	SocialInstagram SocialPlatform = "instagram"
	SocialYouTube   SocialPlatform = "youtube"
	SocialFacebook  SocialPlatform = "facebook"
	SocialX         SocialPlatform = "x"
	SocialTikTok    SocialPlatform = "tiktok"
	SocialWhatsApp  SocialPlatform = "whatsapp"
	SocialTelegram  SocialPlatform = "telegram"
	SocialLinkedIn  SocialPlatform = "linkedin"
	SocialWebsite   SocialPlatform = "website"
)

func (p SocialPlatform) IsValid() bool {
	switch p {
	case SocialInstagram, SocialYouTube, SocialFacebook, SocialX,
		SocialTikTok, SocialWhatsApp, SocialTelegram, SocialLinkedIn, SocialWebsite:
		return true
	default:
		return false
	}
}

type HotlineIcon string

const (
	HotlineIconPhone           HotlineIcon = "phone"
	HotlineIconAlarmWarning    HotlineIcon = "alarm-warning"
	HotlineIconHospital        HotlineIcon = "hospital"
	HotlineIconFirstAidKit     HotlineIcon = "first-aid-kit"
	HotlineIconShieldCheck     HotlineIcon = "shield-check"
	HotlineIconFire            HotlineIcon = "fire"
	HotlineIconLifebuoy        HotlineIcon = "lifebuoy"
	HotlineIconCustomerService HotlineIcon = "customer-service"
	HotlineIconWhatsApp        HotlineIcon = "whatsapp"
	HotlineIconInformation     HotlineIcon = "information"
)

func (i HotlineIcon) IsValid() bool {
	switch i {
	case HotlineIconPhone, HotlineIconAlarmWarning, HotlineIconHospital, HotlineIconFirstAidKit,
		HotlineIconShieldCheck, HotlineIconFire, HotlineIconLifebuoy, HotlineIconCustomerService,
		HotlineIconWhatsApp, HotlineIconInformation:
		return true
	default:
		return false
	}
}

type SocialIcon string

const (
	SocialIconInstagram SocialIcon = "instagram"
	SocialIconYouTube   SocialIcon = "youtube"
	SocialIconFacebook  SocialIcon = "facebook"
	SocialIconX         SocialIcon = "x"
	SocialIconTikTok    SocialIcon = "tiktok"
	SocialIconWhatsApp  SocialIcon = "whatsapp"
	SocialIconTelegram  SocialIcon = "telegram"
	SocialIconLinkedIn  SocialIcon = "linkedin"
	SocialIconWebsite   SocialIcon = "website"
	SocialIconShare     SocialIcon = "share"
	SocialIconMail      SocialIcon = "mail"
	SocialIconPhone     SocialIcon = "phone"
	SocialIconBroadcast SocialIcon = "broadcast"
	SocialIconChat      SocialIcon = "chat"
	SocialIconLinks     SocialIcon = "links"
)

func (i SocialIcon) IsValid() bool {
	switch i {
	case SocialIconInstagram, SocialIconYouTube, SocialIconFacebook, SocialIconX,
		SocialIconTikTok, SocialIconWhatsApp, SocialIconTelegram, SocialIconLinkedIn,
		SocialIconWebsite, SocialIconShare, SocialIconMail, SocialIconPhone,
		SocialIconBroadcast, SocialIconChat, SocialIconLinks:
		return true
	default:
		return false
	}
}

func DefaultSocialIcon(p SocialPlatform) SocialIcon {
	icon := SocialIcon(p)
	if icon.IsValid() {
		return icon
	}
	return SocialIconWebsite
}

type EmergencyHotline struct {
	ID           string      `json:"id"`
	Label        string      `json:"label"`
	ShortLabel   string      `json:"shortLabel"`
	Number       string      `json:"number"`
	Note         string      `json:"note"`
	Icon         HotlineIcon `json:"icon,omitempty"`
	ShowInTopBar bool        `json:"showInTopBar"`
	ShowInFooter bool        `json:"showInFooter"`
	SortOrder    int32       `json:"sortOrder"`
}

type SocialLink struct {
	ID        string         `json:"id"`
	Platform  SocialPlatform `json:"platform"`
	Icon      SocialIcon     `json:"icon,omitempty"`
	Label     string         `json:"label"`
	URL       string         `json:"url"`
	SortOrder int32          `json:"sortOrder"`
}

type Actor struct {
	ID          string
	DisplayName string
}

type SiteSettings struct {
	PortalName        string
	PortalDomain      string
	AgencyName        string
	PortalDescription string
	CopyrightText     string
	OfficeName        string
	OfficeAddress     string
	OfficePhone       string
	OfficialEmail     string
	ServiceHoursLabel *string
	HelpdeskWhatsapp  *string
	OfficeMapsURL     *string
	TrustNote         string
	StandardsNote     string
	Hotlines          []EmergencyHotline
	SocialLinks       []SocialLink
	UpdatedAt         time.Time
	UpdatedBy         *Actor
}

type UpdateInput struct {
	PortalName        string
	PortalDomain      string
	AgencyName        string
	PortalDescription string
	CopyrightText     string
	OfficeName        string
	OfficeAddress     string
	OfficePhone       string
	OfficialEmail     string
	ServiceHoursLabel *string
	HelpdeskWhatsapp  *string
	OfficeMapsURL     *string
	TrustNote         string
	StandardsNote     string
	Hotlines          []EmergencyHotline
	SocialLinks       []SocialLink
}

type Repository interface {
	Get(ctx context.Context) (SiteSettings, error)
	Update(ctx context.Context, input UpdateInput, updatedBy string) (SiteSettings, error)
}

type StaffReader interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

func CanManageSiteSettings(identity StaffIdentity) bool {
	return identity.HasRole(roleAdministrator)
}
