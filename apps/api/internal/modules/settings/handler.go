package settings

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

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

func (h *Handler) GetSiteSettings(ctx context.Context, _ openapi.GetSiteSettingsRequestObject) (openapi.GetSiteSettingsResponseObject, error) {
	item, err := h.service.Get(ctx)
	if err != nil {
		return nil, err
	}
	dto, err := toSiteSettingsDTO(item)
	if err != nil {
		return nil, err
	}
	return openapi.GetSiteSettings200JSONResponse{
		Body: dto,
		Headers: openapi.GetSiteSettings200ResponseHeaders{
			CacheControl: "no-cache",
		},
	}, nil
}

func (h *Handler) UpdateSiteSettings(ctx context.Context, request openapi.UpdateSiteSettingsRequestObject) (openapi.UpdateSiteSettingsResponseObject, error) {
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
			return openapi.UpdateSiteSettings401ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.UpdateSiteSettings403ApplicationProblemPlusJSONResponse(*prob), nil
	}
	if request.Body == nil {
		return openapi.UpdateSiteSettings422ApplicationProblemPlusJSONResponse(
			httpserver.ValidationProblem("Request body is required.", "/api/v1/site-settings"),
		), nil
	}

	input := fromUpdateRequest(*request.Body)
	updated, err := h.service.Update(ctx, identity, input)
	if err != nil {
		var valErr *ValidationError
		if errors.As(err, &valErr) {
			return openapi.UpdateSiteSettings422ApplicationProblemPlusJSONResponse(
				httpserver.ValidationProblem(valErr.Message, "/api/v1/site-settings"),
			), nil
		}
		if errors.Is(err, ErrForbidden) {
			return openapi.UpdateSiteSettings403ApplicationProblemPlusJSONResponse(
				httpserver.ForbiddenProblem("Administrator access required."),
			), nil
		}
		return nil, err
	}

	dto, err := toSiteSettingsDTO(updated)
	if err != nil {
		return nil, err
	}
	return openapi.UpdateSiteSettings200JSONResponse(dto), nil
}

func fromUpdateRequest(req openapi.UpdateSiteSettingsJSONRequestBody) UpdateInput {
	hotlines := make([]EmergencyHotline, 0, len(req.Hotlines))
	for _, h := range req.Hotlines {
		var icon HotlineIcon
		if h.Icon != nil {
			icon = HotlineIcon(*h.Icon)
		}
		hotlines = append(hotlines, EmergencyHotline{
			ID:           h.Id,
			Label:        h.Label,
			ShortLabel:   h.ShortLabel,
			Number:       h.Number,
			Note:         h.Note,
			Icon:         icon,
			ShowInTopBar: h.ShowInTopBar,
			ShowInFooter: h.ShowInFooter,
			SortOrder:    h.SortOrder,
		})
	}

	socialLinks := make([]SocialLink, 0, len(req.SocialLinks))
	for _, s := range req.SocialLinks {
		var icon SocialIcon
		if s.Icon != nil {
			icon = SocialIcon(*s.Icon)
		}
		socialLinks = append(socialLinks, SocialLink{
			ID:        s.Id,
			Platform:  SocialPlatform(s.Platform),
			Icon:      icon,
			Label:     s.Label,
			URL:       s.Url,
			SortOrder: s.SortOrder,
		})
	}

	return UpdateInput{
		PortalName:        req.PortalName,
		PortalDomain:      req.PortalDomain,
		AgencyName:        req.AgencyName,
		PortalDescription: req.PortalDescription,
		CopyrightText:     req.CopyrightText,
		OfficeName:        req.OfficeName,
		OfficeAddress:     req.OfficeAddress,
		OfficePhone:       req.OfficePhone,
		OfficialEmail:     string(req.OfficialEmail),
		ServiceHoursLabel: req.ServiceHoursLabel,
		HelpdeskWhatsapp:  req.HelpdeskWhatsapp,
		OfficeMapsURL:     req.OfficeMapsUrl,
		TrustNote:         req.TrustNote,
		StandardsNote:     req.StandardsNote,
		Hotlines:          hotlines,
		SocialLinks:       socialLinks,
	}
}

func toSiteSettingsDTO(item SiteSettings) (openapi.SiteSettings, error) {
	hotlines := make([]openapi.EmergencyHotline, 0, len(item.Hotlines))
	for _, h := range item.Hotlines {
		icon := openapi.HotlineIcon(h.Icon)
		if icon == "" {
			icon = openapi.HotlineIcon(HotlineIconPhone)
		}
		hotlines = append(hotlines, openapi.EmergencyHotline{
			Id:           h.ID,
			Label:        h.Label,
			ShortLabel:   h.ShortLabel,
			Number:       h.Number,
			Note:         h.Note,
			Icon:         &icon,
			ShowInTopBar: h.ShowInTopBar,
			ShowInFooter: h.ShowInFooter,
			SortOrder:    h.SortOrder,
		})
	}

	socialLinks := make([]openapi.SocialLink, 0, len(item.SocialLinks))
	for _, s := range item.SocialLinks {
		icon := openapi.SocialIcon(s.Icon)
		if icon == "" {
			icon = openapi.SocialIcon(DefaultSocialIcon(s.Platform))
		}
		socialLinks = append(socialLinks, openapi.SocialLink{
			Id:        s.ID,
			Platform:  openapi.SocialPlatform(s.Platform),
			Icon:      &icon,
			Label:     s.Label,
			Url:       s.URL,
			SortOrder: s.SortOrder,
		})
	}

	var updatedBy *openapi.SiteSettingsActor
	if item.UpdatedBy != nil {
		id, err := httpserver.ParseUUID(item.UpdatedBy.ID, "updatedBy.id")
		if err != nil {
			return openapi.SiteSettings{}, err
		}
		updatedBy = &openapi.SiteSettingsActor{
			Id:          id,
			DisplayName: item.UpdatedBy.DisplayName,
		}
	}

	return openapi.SiteSettings{
		PortalName:        item.PortalName,
		PortalDomain:      item.PortalDomain,
		AgencyName:        item.AgencyName,
		PortalDescription: item.PortalDescription,
		CopyrightText:     item.CopyrightText,
		OfficeName:        item.OfficeName,
		OfficeAddress:     item.OfficeAddress,
		OfficePhone:       item.OfficePhone,
		OfficialEmail:     openapi_types.Email(item.OfficialEmail),
		ServiceHoursLabel: item.ServiceHoursLabel,
		HelpdeskWhatsapp:  item.HelpdeskWhatsapp,
		OfficeMapsUrl:     item.OfficeMapsURL,
		TrustNote:         item.TrustNote,
		StandardsNote:     item.StandardsNote,
		Hotlines:          hotlines,
		SocialLinks:       socialLinks,
		UpdatedAt:         item.UpdatedAt.UTC(),
		UpdatedBy:         updatedBy,
	}, nil
}
