package navigation

import (
	"fmt"
	"net/url"
	"strings"
)

func ValidateAndNormalize(input UpdateInput) (UpdateInput, error) {
	if input.Variant != VariantPriorityRail && input.Variant != VariantEditorialIndex {
		return UpdateInput{}, invalid("Unsupported navigation variant: %s.", input.Variant)
	}

	cta, err := validateCta(input.Cta)
	if err != nil {
		return UpdateInput{}, err
	}

	if len(input.Menus) > MaxTopLevelMenus {
		return UpdateInput{}, invalid("At most %d top-level menus are allowed.", MaxTopLevelMenus)
	}

	seenIDs := make(map[string]struct{})
	menus := make([]NavMenuItem, 0, len(input.Menus))
	visibleCount := 0

	for i, m := range input.Menus {
		normalized, err := validateMenu(m, i, seenIDs)
		if err != nil {
			return UpdateInput{}, err
		}
		if normalized.Visible {
			visibleCount++
		}
		menus = append(menus, normalized)
	}

	if visibleCount == 0 {
		return UpdateInput{}, invalid("At least 1 visible top-level menu is required.")
	}

	return UpdateInput{
		Variant: input.Variant,
		Cta:     cta,
		Menus:   menus,
		Version: input.Version,
	}, nil
}

func validateCta(cta NavCta) (NavCta, error) {
	label := strings.TrimSpace(cta.Label)
	href := strings.TrimSpace(cta.Href)

	if cta.Visible {
		if label == "" {
			return NavCta{}, invalid("CTA label is required when CTA is visible.")
		}
		validHref, err := validateSafeHref(href, "CTA href")
		if err != nil {
			return NavCta{}, err
		}
		href = validHref
	} else if href != "" {
		validHref, err := validateSafeHref(href, "CTA href")
		if err != nil {
			return NavCta{}, err
		}
		href = validHref
	}

	return NavCta{
		Label:   label,
		Href:    href,
		Visible: cta.Visible,
	}, nil
}

func validateMenu(m NavMenuItem, idx int, seenIDs map[string]struct{}) (NavMenuItem, error) {
	prefix := fmt.Sprintf("Menu %d", idx+1)

	id, err := requireUniqueID(m.ID, prefix+" ID", seenIDs)
	if err != nil {
		return NavMenuItem{}, err
	}
	label, err := requireTrimmed(m.Label, prefix+" label")
	if err != nil {
		return NavMenuItem{}, err
	}
	href, err := validateSafeHref(m.Href, prefix+" href")
	if err != nil {
		return NavMenuItem{}, err
	}

	out := NavMenuItem{
		ID:          id,
		Label:       label,
		Href:        href,
		Type:        m.Type,
		Visible:     m.Visible,
		Description: trimOptional(m.Description),
	}

	switch m.Type {
	case MenuTypeLink:
		// Strip dropdown/mega fields for link menus.
	case MenuTypeDropdown:
		items, err := validateSubItems(m.Items, prefix, seenIDs)
		if err != nil {
			return NavMenuItem{}, err
		}
		out.Items = items
	case MenuTypeMega:
		cols, err := validateMegaColumns(m.Columns, prefix, seenIDs)
		if err != nil {
			return NavMenuItem{}, err
		}
		spotlight, err := validateSpotlight(m.Spotlight, prefix)
		if err != nil {
			return NavMenuItem{}, err
		}
		out.Columns = cols
		out.Spotlight = spotlight
	default:
		return NavMenuItem{}, invalid("%s has an invalid type: %s.", prefix, m.Type)
	}

	return out, nil
}

func validateMegaColumns(cols []NavMegaColumn, parent string, seenIDs map[string]struct{}) ([]NavMegaColumn, error) {
	if len(cols) == 0 {
		return nil, nil
	}
	out := make([]NavMegaColumn, 0, len(cols))
	for i, col := range cols {
		prefix := fmt.Sprintf("%s column %d", parent, i+1)
		id, err := requireUniqueID(col.ID, prefix+" ID", seenIDs)
		if err != nil {
			return nil, err
		}
		title, err := requireTrimmed(col.Title, prefix+" title")
		if err != nil {
			return nil, err
		}
		items, err := validateSubItems(col.Items, prefix, seenIDs)
		if err != nil {
			return nil, err
		}
		out = append(out, NavMegaColumn{
			ID:    id,
			Title: title,
			Items: items,
		})
	}
	return out, nil
}

func validateSubItems(items []NavSubItem, parent string, seenIDs map[string]struct{}) ([]NavSubItem, error) {
	if len(items) == 0 {
		return nil, nil
	}
	out := make([]NavSubItem, 0, len(items))
	for i, s := range items {
		prefix := fmt.Sprintf("%s item %d", parent, i+1)
		id, err := requireUniqueID(s.ID, prefix+" ID", seenIDs)
		if err != nil {
			return nil, err
		}
		label, err := requireTrimmed(s.Label, prefix+" label")
		if err != nil {
			return nil, err
		}
		href, err := validateSafeHref(s.Href, prefix+" href")
		if err != nil {
			return nil, err
		}
		children, err := validateNestedChildren(s.Children, prefix, seenIDs)
		if err != nil {
			return nil, err
		}
		out = append(out, NavSubItem{
			ID:          id,
			Label:       label,
			Href:        href,
			Description: trimOptional(s.Description),
			Badge:       trimOptional(s.Badge),
			Children:    children,
		})
	}
	return out, nil
}

func validateNestedChildren(children []NavNestedChild, parent string, seenIDs map[string]struct{}) ([]NavNestedChild, error) {
	if len(children) == 0 {
		return nil, nil
	}
	out := make([]NavNestedChild, 0, len(children))
	for i, c := range children {
		prefix := fmt.Sprintf("%s child %d", parent, i+1)
		id, err := requireUniqueID(c.ID, prefix+" ID", seenIDs)
		if err != nil {
			return nil, err
		}
		label, err := requireTrimmed(c.Label, prefix+" label")
		if err != nil {
			return nil, err
		}
		href, err := validateSafeHref(c.Href, prefix+" href")
		if err != nil {
			return nil, err
		}
		out = append(out, NavNestedChild{
			ID:    id,
			Label: label,
			Href:  href,
		})
	}
	return out, nil
}

func validateSpotlight(sp *NavSpotlight, parent string) (*NavSpotlight, error) {
	if sp == nil {
		return nil, nil
	}
	prefix := parent + " spotlight"
	kicker, err := requireTrimmed(sp.Kicker, prefix+" kicker")
	if err != nil {
		return nil, err
	}
	title, err := requireTrimmed(sp.Title, prefix+" title")
	if err != nil {
		return nil, err
	}
	description, err := requireTrimmed(sp.Description, prefix+" description")
	if err != nil {
		return nil, err
	}
	ctaLabel, err := requireTrimmed(sp.CtaLabel, prefix+" CTA label")
	if err != nil {
		return nil, err
	}
	href, err := validateSafeHref(sp.Href, prefix+" href")
	if err != nil {
		return nil, err
	}
	return &NavSpotlight{
		Kicker:      kicker,
		Title:       title,
		Description: description,
		CtaLabel:    ctaLabel,
		Href:        href,
	}, nil
}

func requireTrimmed(raw, label string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", invalid("%s is required.", label)
	}
	return trimmed, nil
}

func trimOptional(raw *string) *string {
	if raw == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}

func requireUniqueID(raw, label string, seen map[string]struct{}) (string, error) {
	id, err := requireTrimmed(raw, label)
	if err != nil {
		return "", err
	}
	if _, exists := seen[id]; exists {
		return "", invalid("Duplicate navigation ID: %s.", id)
	}
	seen[id] = struct{}{}
	return id, nil
}

func validateSafeHref(raw, label string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", invalid("%s is required.", label)
	}
	if strings.HasPrefix(trimmed, "/") {
		if strings.HasPrefix(trimmed, "//") {
			return "", invalid("%s must not be a protocol-relative URL.", label)
		}
		if _, err := url.Parse(trimmed); err != nil {
			return "", invalid("%s must be a valid relative path.", label)
		}
		return trimmed, nil
	}

	parsed, err := url.Parse(trimmed)
	if err != nil {
		return "", invalid("%s must be a valid URL or relative path.", label)
	}
	scheme := strings.ToLower(parsed.Scheme)
	if (scheme != "http" && scheme != "https") || strings.TrimSpace(parsed.Host) == "" {
		return "", invalid("%s must be an internal path starting with / or an http(s) URL.", label)
	}
	return trimmed, nil
}
