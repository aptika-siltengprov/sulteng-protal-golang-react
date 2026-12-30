package settings

import (
	"context"
	"errors"
	"fmt"
	"net/mail"
	"net/url"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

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

type EmergencyHotline struct {
	ID           string `json:"id"`
	Label        string `json:"label"`
	ShortLabel   string `json:"shortLabel"`
	Number       string `json:"number"`
	Note         string `json:"note"`
	ShowInTopBar bool   `json:"showInTopBar"`
	ShowInFooter bool   `json:"showInFooter"`
	SortOrder    int32  `json:"sortOrder"`
}

type SocialLink struct {
	ID        string         `json:"id"`
	Platform  SocialPlatform `json:"platform"`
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

func ValidateAndNormalize(input UpdateInput) (UpdateInput, error) {
	var err error
	out := UpdateInput{}

	if out.PortalName, err = requireText(input.PortalName, "Portal name", maxShortFieldLen); err != nil {
		return UpdateInput{}, err
	}
	if out.PortalDomain, err = requireText(input.PortalDomain, "Portal domain", maxShortFieldLen); err != nil {
		return UpdateInput{}, err
	}
	if out.AgencyName, err = requireText(input.AgencyName, "Agency name", maxAgencyNameLen); err != nil {
		return UpdateInput{}, err
	}
	if out.PortalDescription, err = requireText(input.PortalDescription, "Portal description", maxLongFieldLen); err != nil {
		return UpdateInput{}, err
	}
	if out.CopyrightText, err = requireText(input.CopyrightText, "Copyright text", maxMediumFieldLen); err != nil {
		return UpdateInput{}, err
	}
	if out.OfficeName, err = requireText(input.OfficeName, "Office name", maxOfficeNameLen); err != nil {
		return UpdateInput{}, err
	}
	if out.OfficeAddress, err = requireText(input.OfficeAddress, "Office address", maxOfficeAddressLen); err != nil {
		return UpdateInput{}, err
	}
	if out.OfficePhone, err = validatePhone(input.OfficePhone, "Office phone", maxPhoneFieldLen); err != nil {
		return UpdateInput{}, err
	}
	if out.OfficialEmail, err = validateEmail(input.OfficialEmail); err != nil {
		return UpdateInput{}, err
	}
	if out.ServiceHoursLabel, err = optionalText(input.ServiceHoursLabel, "Service hours", maxServiceHoursLen); err != nil {
		return UpdateInput{}, err
	}
	if out.HelpdeskWhatsapp, err = normalizeWhatsapp(input.HelpdeskWhatsapp); err != nil {
		return UpdateInput{}, err
	}
	if out.OfficeMapsURL, err = optionalHTTPSURL(input.OfficeMapsURL, "Office maps URL"); err != nil {
		return UpdateInput{}, err
	}
	if out.TrustNote, err = requireText(input.TrustNote, "Trust note", maxTrustNoteLen); err != nil {
		return UpdateInput{}, err
	}
	if out.StandardsNote, err = requireText(input.StandardsNote, "Standards note", maxStandardsNoteLen); err != nil {
		return UpdateInput{}, err
	}
	if out.Hotlines, err = validateHotlines(input.Hotlines); err != nil {
		return UpdateInput{}, err
	}
	if out.SocialLinks, err = validateSocialLinks(input.SocialLinks); err != nil {
		return UpdateInput{}, err
	}

	return out, nil
}

func requireText(raw, label string, maxLen int) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", invalid("%s is required.", label)
	}
	if utf8.RuneCountInString(trimmed) > maxLen {
		return "", invalid("%s must be %d characters or fewer.", label, maxLen)
	}
	return trimmed, nil
}

func optionalText(raw *string, label string, maxLen int) (*string, error) {
	if raw == nil {
		return nil, nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil, nil
	}
	if utf8.RuneCountInString(trimmed) > maxLen {
		return nil, invalid("%s must be %d characters or fewer.", label, maxLen)
	}
	return &trimmed, nil
}

func validateEmail(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", invalid("Official email is required.")
	}
	if utf8.RuneCountInString(trimmed) > maxEmailLen {
		return "", invalid("Official email must be %d characters or fewer.", maxEmailLen)
	}
	parsed, err := mail.ParseAddress(trimmed)
	if err != nil || parsed.Address != trimmed || !strings.Contains(parsed.Address, "@") {
		return "", invalid("Official email must be a valid email address.")
	}
	return trimmed, nil
}

func validatePhone(raw, label string, maxLen int) (string, error) {
	trimmed, err := requireText(raw, label, maxLen)
	if err != nil {
		return "", err
	}
	digits := 0
	for _, r := range trimmed {
		switch {
		case unicode.IsDigit(r):
			digits++
		case r == '+' || r == '-' || r == '(' || r == ')' || r == ' ':
		default:
			return "", invalid("%s may only contain digits, spaces, +, -, (, and ).", label)
		}
	}
	if digits == 0 {
		return "", invalid("%s must contain at least one digit.", label)
	}
	return trimmed, nil
}

func normalizeWhatsapp(raw *string) (*string, error) {
	if raw == nil {
		return nil, nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil, nil
	}
	var b strings.Builder
	for _, r := range trimmed {
		if unicode.IsDigit(r) {
			b.WriteRune(r)
		}
	}
	digits := b.String()
	if strings.HasPrefix(digits, "0") {
		digits = "62" + digits[1:]
	}
	if len(digits) < minWhatsappDigits || len(digits) > maxWhatsappDigits {
		return nil, invalid("Helpdesk WhatsApp number must contain between %d and %d digits.", minWhatsappDigits, maxWhatsappDigits)
	}
	return &digits, nil
}

func optionalHTTPSURL(raw *string, label string) (*string, error) {
	if raw == nil {
		return nil, nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil, nil
	}
	validated, err := validateHTTPSURL(trimmed, label)
	if err != nil {
		return nil, err
	}
	return &validated, nil
}

func validateHTTPSURL(raw, label string) (string, error) {
	trimmed, err := requireText(raw, label, maxURLLen)
	if err != nil {
		return "", err
	}
	parsed, err := url.Parse(trimmed)
	if err != nil || parsed.Scheme != "https" || strings.TrimSpace(parsed.Host) == "" {
		return "", invalid("%s must be a valid https:// URL.", label)
	}
	return trimmed, nil
}

func validateHotlines(items []EmergencyHotline) ([]EmergencyHotline, error) {
	if len(items) == 0 {
		return nil, invalid("At least 1 emergency hotline is required.")
	}
	if len(items) > MaxHotlines {
		return nil, invalid("At most %d emergency hotlines are allowed.", MaxHotlines)
	}

	sorted := slices.Clone(items)
	slices.SortStableFunc(sorted, func(a, b EmergencyHotline) int {
		return int(a.SortOrder - b.SortOrder)
	})

	seenIDs := make(map[string]struct{}, len(sorted))
	topBarCount := 0
	out := make([]EmergencyHotline, 0, len(sorted))

	for idx, item := range sorted {
		id, err := requireText(item.ID, fmt.Sprintf("Hotline %d ID", idx+1), maxItemIDLen)
		if err != nil {
			return nil, err
		}
		if _, exists := seenIDs[id]; exists {
			return nil, invalid("Duplicate hotline ID: %s.", id)
		}
		seenIDs[id] = struct{}{}

		label, err := requireText(item.Label, fmt.Sprintf("Hotline %d label", idx+1), maxHotlineLabelLen)
		if err != nil {
			return nil, err
		}
		shortLabel, err := requireText(item.ShortLabel, fmt.Sprintf("Hotline %d short label", idx+1), maxHotlineShortLen)
		if err != nil {
			return nil, err
		}
		number, err := validatePhone(item.Number, fmt.Sprintf("Hotline %d number", idx+1), maxHotlineNumberLen)
		if err != nil {
			return nil, err
		}
		note := strings.TrimSpace(item.Note)
		if utf8.RuneCountInString(note) > maxHotlineNoteLen {
			return nil, invalid("Hotline %d note must be %d characters or fewer.", idx+1, maxHotlineNoteLen)
		}
		if item.ShowInTopBar {
			topBarCount++
		}

		out = append(out, EmergencyHotline{
			ID:           id,
			Label:        label,
			ShortLabel:   shortLabel,
			Number:       number,
			Note:         note,
			ShowInTopBar: item.ShowInTopBar,
			ShowInFooter: item.ShowInFooter,
			SortOrder:    int32(idx),
		})
	}

	if topBarCount > MaxTopBarHotlines {
		return nil, invalid("At most %d hotlines may be shown in the top bar.", MaxTopBarHotlines)
	}

	return out, nil
}

func validateSocialLinks(items []SocialLink) ([]SocialLink, error) {
	if len(items) > MaxSocialLinks {
		return nil, invalid("At most %d social links are allowed.", MaxSocialLinks)
	}
	if len(items) == 0 {
		return []SocialLink{}, nil
	}

	sorted := slices.Clone(items)
	slices.SortStableFunc(sorted, func(a, b SocialLink) int {
		return int(a.SortOrder - b.SortOrder)
	})

	seenIDs := make(map[string]struct{}, len(sorted))
	out := make([]SocialLink, 0, len(sorted))

	for idx, item := range sorted {
		id, err := requireText(item.ID, fmt.Sprintf("Social link %d ID", idx+1), maxItemIDLen)
		if err != nil {
			return nil, err
		}
		if _, exists := seenIDs[id]; exists {
			return nil, invalid("Duplicate social link ID: %s.", id)
		}
		seenIDs[id] = struct{}{}

		if !item.Platform.IsValid() {
			return nil, invalid("Social link %d has an unsupported platform: %s.", idx+1, item.Platform)
		}
		label, err := requireText(item.Label, fmt.Sprintf("Social link %d label", idx+1), maxSocialLabelLen)
		if err != nil {
			return nil, err
		}
		rawURL, err := validateHTTPSURL(item.URL, fmt.Sprintf("Social link %d URL", idx+1))
		if err != nil {
			return nil, err
		}

		out = append(out, SocialLink{
			ID:        id,
			Platform:  item.Platform,
			Label:     label,
			URL:       rawURL,
			SortOrder: int32(idx),
		})
	}

	return out, nil
}
