package navigation

import (
	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

func fromUpdateRequest(req openapi.UpdatePortalNavigationRequest) UpdateInput {
	return UpdateInput{
		Variant: NavVariantID(req.Variant),
		Cta: NavCta{
			Label:   req.Cta.Label,
			Href:    req.Cta.Href,
			Visible: req.Cta.Visible,
		},
		Menus:   fromNavMenusDTO(req.Menus),
		Version: req.Version,
	}
}

func fromNavMenusDTO(menus []openapi.NavMenuItem) []NavMenuItem {
	out := make([]NavMenuItem, 0, len(menus))
	for _, m := range menus {
		item := NavMenuItem{
			ID:          m.Id,
			Label:       m.Label,
			Href:        m.Href,
			Type:        NavMenuType(m.Type),
			Visible:     m.Visible,
			Description: m.Description,
		}
		if m.Items != nil {
			item.Items = fromNavSubItemsDTO(*m.Items)
		}
		if m.Columns != nil {
			cols := make([]NavMegaColumn, 0, len(*m.Columns))
			for _, col := range *m.Columns {
				cols = append(cols, NavMegaColumn{
					ID:    col.Id,
					Title: col.Title,
					Items: fromNavSubItemsDTO(col.Items),
				})
			}
			item.Columns = cols
		}
		if m.Spotlight != nil {
			item.Spotlight = &NavSpotlight{
				Kicker:      m.Spotlight.Kicker,
				Title:       m.Spotlight.Title,
				Description: m.Spotlight.Description,
				CtaLabel:    m.Spotlight.CtaLabel,
				Href:        m.Spotlight.Href,
			}
		}
		out = append(out, item)
	}
	return out
}

func fromNavSubItemsDTO(items []openapi.NavSubItem) []NavSubItem {
	out := make([]NavSubItem, 0, len(items))
	for _, s := range items {
		sub := NavSubItem{
			ID:          s.Id,
			Label:       s.Label,
			Href:        s.Href,
			Description: s.Description,
			Badge:       s.Badge,
		}
		if s.Children != nil {
			children := make([]NavNestedChild, 0, len(*s.Children))
			for _, c := range *s.Children {
				children = append(children, NavNestedChild{
					ID:          c.Id,
					Label:       c.Label,
					Href:        c.Href,
					HasChildren: c.Children != nil && len(*c.Children) > 0,
				})
			}
			sub.Children = children
		}
		out = append(out, sub)
	}
	return out
}

func toNavCtaDTO(cta NavCta) openapi.NavCta {
	return openapi.NavCta{
		Label:   cta.Label,
		Href:    cta.Href,
		Visible: cta.Visible,
	}
}

func toPublicNavigationDTO(item PortalNavigation) openapi.PublicPortalNavigation {
	return openapi.PublicPortalNavigation{
		Variant:   openapi.NavVariantId(item.Variant),
		Cta:       toNavCtaDTO(item.Cta),
		Menus:     toNavMenusDTO(item.Menus),
		UpdatedAt: item.UpdatedAt.UTC(),
	}
}

func toAdminNavigationDTO(item PortalNavigation) (openapi.AdminPortalNavigation, error) {
	var updatedBy *openapi.PortalNavigationActor
	if item.UpdatedBy != nil {
		id, err := httpserver.ParseUUID(item.UpdatedBy.ID, "updatedBy.id")
		if err != nil {
			return openapi.AdminPortalNavigation{}, err
		}
		updatedBy = &openapi.PortalNavigationActor{
			Id:          id,
			DisplayName: item.UpdatedBy.DisplayName,
		}
	}

	return openapi.AdminPortalNavigation{
		Variant:   openapi.NavVariantId(item.Variant),
		Cta:       toNavCtaDTO(item.Cta),
		Menus:     toNavMenusDTO(item.Menus),
		Version:   item.Version,
		UpdatedAt: item.UpdatedAt.UTC(),
		UpdatedBy: updatedBy,
	}, nil
}

func toNavMenusDTO(menus []NavMenuItem) []openapi.NavMenuItem {
	out := make([]openapi.NavMenuItem, 0, len(menus))
	for _, m := range menus {
		dto := openapi.NavMenuItem{
			Id:          m.ID,
			Label:       m.Label,
			Href:        m.Href,
			Type:        openapi.NavMenuType(m.Type),
			Visible:     m.Visible,
			Description: m.Description,
		}
		if len(m.Items) > 0 {
			items := toNavSubItemsDTO(m.Items)
			dto.Items = &items
		}
		if len(m.Columns) > 0 {
			cols := make([]openapi.NavMegaColumn, 0, len(m.Columns))
			for _, col := range m.Columns {
				cols = append(cols, openapi.NavMegaColumn{
					Id:    col.ID,
					Title: col.Title,
					Items: toNavSubItemsDTO(col.Items),
				})
			}
			dto.Columns = &cols
		}
		if m.Spotlight != nil {
			dto.Spotlight = &openapi.NavSpotlight{
				Kicker:      m.Spotlight.Kicker,
				Title:       m.Spotlight.Title,
				Description: m.Spotlight.Description,
				CtaLabel:    m.Spotlight.CtaLabel,
				Href:        m.Spotlight.Href,
			}
		}
		out = append(out, dto)
	}
	return out
}

func toNavSubItemsDTO(items []NavSubItem) []openapi.NavSubItem {
	out := make([]openapi.NavSubItem, 0, len(items))
	for _, s := range items {
		dto := openapi.NavSubItem{
			Id:          s.ID,
			Label:       s.Label,
			Href:        s.Href,
			Description: s.Description,
			Badge:       s.Badge,
		}
		if len(s.Children) > 0 {
			children := make([]openapi.NavNestedChild, 0, len(s.Children))
			for _, c := range s.Children {
				children = append(children, openapi.NavNestedChild{
					Id:    c.ID,
					Label: c.Label,
					Href:  c.Href,
				})
			}
			dto.Children = &children
		}
		out = append(out, dto)
	}
	return out
}
