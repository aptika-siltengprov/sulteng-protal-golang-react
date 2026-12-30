package navigation

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

type Handler struct {
	service    *Service
	sessionMgr *scs.SessionManager
	now        func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager) *Handler {
	return &Handler{
		service:    service,
		sessionMgr: sessionMgr,
		now:        time.Now,
	}
}

func (h *Handler) GetPublicNavigation(ctx context.Context, _ openapi.GetPublicNavigationRequestObject) (openapi.GetPublicNavigationResponseObject, error) {
	item, err := h.service.GetPublic(ctx)
	if err != nil {
		return nil, err
	}
	return openapi.GetPublicNavigation200JSONResponse{
		Body: toPublicNavigationDTO(item),
		Headers: openapi.GetPublicNavigation200ResponseHeaders{
			CacheControl: "no-cache",
		},
	}, nil
}

func (h *Handler) GetAdminNavigation(ctx context.Context, _ openapi.GetAdminNavigationRequestObject) (openapi.GetAdminNavigationResponseObject, error) {
	identity, prob, err := httpserver.RequireAuth(ctx, httpserver.AuthOptions[StaffIdentity]{
		SessionMgr:       h.sessionMgr,
		Now:              h.now(),
		Lookup:           h.service.Authenticate,
		IsUnauthorized:   func(err error) bool { return errors.Is(err, ErrUnauthorized) },
		IsPasswordChange: func(err error) bool { return errors.Is(err, ErrPasswordChangeRequired) },
	})
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == 401 {
			return openapi.GetAdminNavigation401ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse(*prob), nil
	}

	item, err := h.service.GetAdmin(ctx, identity)
	if err != nil {
		if errors.Is(err, ErrForbidden) {
			return openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse(
				httpserver.ForbiddenProblem("Administrator access required."),
			), nil
		}
		return nil, err
	}

	dto, err := toAdminNavigationDTO(item)
	if err != nil {
		return nil, err
	}
	return openapi.GetAdminNavigation200JSONResponse(dto), nil
}

func (h *Handler) UpdateAdminNavigation(_ context.Context, _ openapi.UpdateAdminNavigationRequestObject) (openapi.UpdateAdminNavigationResponseObject, error) {
	return openapi.UpdateAdminNavigation501ApplicationProblemPlusJSONResponse(
		httpserver.NewProblem(http.StatusNotImplemented, "https://gov-portal.local/problems/not-implemented", "Not Implemented", "Portal navigation update is not yet implemented.", "/api/v1/admin/navigation"),
	), nil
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
