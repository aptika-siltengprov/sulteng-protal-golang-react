package settings

import (
	"context"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/session"
)

type fakeRepo struct {
	data SiteSettings
}

func (r *fakeRepo) Get(_ context.Context) (SiteSettings, error) {
	return r.data, nil
}

func (r *fakeRepo) Update(_ context.Context, input UpdateInput, updatedBy string) (SiteSettings, error) {
	r.data = SiteSettings{
		PortalName:        input.PortalName,
		PortalDomain:      input.PortalDomain,
		AgencyName:        input.AgencyName,
		PortalDescription: input.PortalDescription,
		CopyrightText:     input.CopyrightText,
		OfficeName:        input.OfficeName,
		OfficeAddress:     input.OfficeAddress,
		OfficePhone:       input.OfficePhone,
		OfficialEmail:     input.OfficialEmail,
		ServiceHoursLabel: input.ServiceHoursLabel,
		HelpdeskWhatsapp:  input.HelpdeskWhatsapp,
		OfficeMapsURL:     input.OfficeMapsURL,
		TrustNote:         input.TrustNote,
		StandardsNote:     input.StandardsNote,
		Hotlines:          input.Hotlines,
		SocialLinks:       input.SocialLinks,
		UpdatedAt:         time.Date(2026, 12, 30, 5, 0, 0, 0, time.UTC),
		UpdatedBy: &Actor{
			ID:          updatedBy,
			DisplayName: "Admin User",
		},
	}
	return r.data, nil
}

type fakeStaffReader struct {
	members map[string]StaffIdentity
}

func (r *fakeStaffReader) GetByID(_ context.Context, id string) (StaffIdentity, error) {
	m, ok := r.members[id]
	if !ok {
		return StaffIdentity{}, ErrNotFound
	}
	return m, nil
}

func seededSettings() SiteSettings {
	return SiteSettings{
		PortalName:        "Pemprov Sulteng",
		PortalDomain:      "sultengprov.go.id",
		AgencyName:        "Diskominfo Sulteng",
		PortalDescription: "Portal resmi.",
		CopyrightText:     "© 2026 Diskominfo",
		OfficeName:        "Kantor Gubernur",
		OfficeAddress:     "Jl. Dr. Sam Ratulangi No. 101, Palu",
		OfficePhone:       "(0451) 421111",
		OfficialEmail:     "ppid@sultengprov.go.id",
		TrustNote:         "Dilindungi UU PDP",
		StandardsNote:     "WCAG 2.2 AA",
		Hotlines: []EmergencyHotline{
			{ID: "112", Label: "Darurat", ShortLabel: "Darurat", Number: "112", ShowInTopBar: true, ShowInFooter: true, SortOrder: 0},
		},
		SocialLinks: []SocialLink{},
		UpdatedAt:   time.Date(2026, 12, 30, 1, 0, 0, 0, time.UTC),
	}
}

func validUpdateBody() openapi.UpdateSiteSettingsJSONRequestBody {
	wa := "0811-4500-112"
	return openapi.UpdateSiteSettingsJSONRequestBody{
		PortalName:        "Pemprov Sulteng Baru",
		PortalDomain:      "sultengprov.go.id",
		AgencyName:        "Diskominfo Sulteng",
		PortalDescription: "Deskripsi baru.",
		CopyrightText:     "© 2026 Diskominfo",
		OfficeName:        "Kantor Gubernur",
		OfficeAddress:     "Jl. Dr. Sam Ratulangi No. 101, Palu",
		OfficePhone:       "(0451) 421111",
		OfficialEmail:     openapi_types.Email("ppid@sultengprov.go.id"),
		HelpdeskWhatsapp:  &wa,
		TrustNote:         "Dilindungi UU PDP",
		StandardsNote:     "WCAG 2.2 AA",
		Hotlines: []openapi.EmergencyHotline{
			{Id: "112", Label: "Darurat", ShortLabel: "Darurat", Number: "112", Note: "24 Jam", ShowInTopBar: true, ShowInFooter: true, SortOrder: 0},
		},
		SocialLinks: []openapi.SocialLink{},
	}
}

func sessionCtx(t *testing.T, mgr *scs.SessionManager, staffID string, version int) context.Context {
	t.Helper()
	ctx, err := mgr.Load(context.Background(), "")
	require.NoError(t, err)
	mgr.Put(ctx, session.StaffMemberIDKey, staffID)
	mgr.Put(ctx, session.VersionKey, version)
	return ctx
}

func TestHandler_GetSetsNoCacheHeader(t *testing.T) {
	mgr := scs.New()
	repo := &fakeRepo{data: seededSettings()}
	h := NewHandler(NewService(repo), mgr, platformauth.NewSessionAuthenticator(&fakeStaffReader{}))

	resp, err := h.GetSiteSettings(context.Background(), openapi.GetSiteSettingsRequestObject{})
	require.NoError(t, err)

	okResp, ok := resp.(openapi.GetSiteSettings200JSONResponse)
	require.True(t, ok)
	assert.Equal(t, "no-cache", okResp.Headers.CacheControl)
	assert.Equal(t, "Pemprov Sulteng", okResp.Body.PortalName)
	assert.Nil(t, okResp.Body.UpdatedBy)
}

func TestHandler_UpdateEnforcesAuthAndAdministratorRole(t *testing.T) {
	const (
		adminID    = "01950000-0000-7000-8000-000000000001"
		operatorID = "01950000-0000-7000-8000-000000000002"
	)

	mgr := scs.New()
	repo := &fakeRepo{data: seededSettings()}
	staffReader := &fakeStaffReader{
		members: map[string]StaffIdentity{
			adminID:    {ID: adminID, IsActive: true, SessionVersion: 1, Roles: []string{"administrator"}},
			operatorID: {ID: operatorID, IsActive: true, SessionVersion: 1, Roles: []string{"operator"}},
		},
	}
	h := NewHandler(NewService(repo), mgr, platformauth.NewSessionAuthenticator(staffReader))
	body := validUpdateBody()

	unauthCtx, err := mgr.Load(context.Background(), "")
	require.NoError(t, err)
	resp, err := h.UpdateSiteSettings(unauthCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	_, is401 := resp.(openapi.UpdateSiteSettings401ApplicationProblemPlusJSONResponse)
	assert.True(t, is401)

	opCtx := sessionCtx(t, mgr, operatorID, 1)
	resp, err = h.UpdateSiteSettings(opCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	_, is403 := resp.(openapi.UpdateSiteSettings403ApplicationProblemPlusJSONResponse)
	assert.True(t, is403)

	adminCtx := sessionCtx(t, mgr, adminID, 1)
	resp, err = h.UpdateSiteSettings(adminCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	okResp, is200 := resp.(openapi.UpdateSiteSettings200JSONResponse)
	require.True(t, is200)
	assert.Equal(t, "Pemprov Sulteng Baru", okResp.PortalName)
	require.NotNil(t, okResp.HelpdeskWhatsapp)
	assert.Equal(t, "628114500112", *okResp.HelpdeskWhatsapp)
	require.NotNil(t, okResp.UpdatedBy)
	assert.Equal(t, "Admin User", okResp.UpdatedBy.DisplayName)
}
