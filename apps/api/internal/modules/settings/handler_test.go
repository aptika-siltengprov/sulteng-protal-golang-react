package settings

import (
	"context"
	"encoding/json"
	"testing"

	"github.com/alexedwards/scs/v2"
	"github.com/jackc/pgx/v5"
	openapi_types "github.com/oapi-codegen/runtime/types"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/session"
)

const (
	testAdminID    = "01950000-0000-7000-8000-000000000001"
	testOperatorID = "01950000-0000-7000-8000-000000000002"
)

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

func setupSettingsTestTx(t *testing.T, updatedBy *string) (pgx.Tx, *scs.SessionManager, *PostgresRepository, *Handler) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	_, err = tx.Exec(ctx, `
		INSERT INTO staff_members (id, email, display_name, is_active, must_change_password, session_version)
		VALUES ($1, 'settings-test-admin@gov.local', 'Admin User', TRUE, FALSE, 1)
		ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name
	`, testAdminID)
	require.NoError(t, err)

	hotlinesJSON, err := json.Marshal([]EmergencyHotline{
		{ID: "119", Label: "Ambulans", ShortLabel: "Ambulans", Number: "119", ShowInTopBar: false, ShowInFooter: true, SortOrder: 1},
		{ID: "112", Label: "Darurat", ShortLabel: "Darurat", Number: "112", ShowInTopBar: true, ShowInFooter: true, SortOrder: 0},
	})
	require.NoError(t, err)
	socialJSON, err := json.Marshal([]SocialLink{})
	require.NoError(t, err)

	_, err = tx.Exec(ctx, `
		UPDATE site_settings
		SET
			portal_name = 'Pemprov Sulteng',
			portal_domain = 'sultengprov.go.id',
			agency_name = 'Diskominfo Sulteng',
			portal_description = 'Portal resmi.',
			copyright_text = '© 2026 Diskominfo',
			office_name = 'Kantor Gubernur',
			office_address = 'Jl. Dr. Sam Ratulangi No. 101, Palu',
			office_phone = '(0451) 421111',
			official_email = 'ppid@sultengprov.go.id',
			trust_note = 'Dilindungi UU PDP',
			standards_note = 'WCAG 2.2 AA',
			hotlines = $1,
			social_links = $2,
			updated_by = $3
		WHERE id = 1
	`, hotlinesJSON, socialJSON, updatedBy)
	require.NoError(t, err)

	mgr := scs.New()
	repo := NewRepository(tx)
	staffReader := &fakeStaffReader{
		members: map[string]StaffIdentity{
			testAdminID:    {ID: testAdminID, IsActive: true, SessionVersion: 1, Roles: []string{"administrator"}},
			testOperatorID: {ID: testOperatorID, IsActive: true, SessionVersion: 1, Roles: []string{"operator"}},
		},
	}
	h := NewHandler(NewService(repo), mgr, platformauth.NewSessionAuthenticator(staffReader))
	return tx, mgr, repo, h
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
		SocialLinks: []openapi.SocialLink{
			{Id: "ig", Platform: openapi.SocialPlatformInstagram, Label: "Instagram", Url: "https://instagram.com/pemprovsulteng", SortOrder: 0},
		},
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
	_, _, _, h := setupSettingsTestTx(t, nil)

	resp, err := h.GetSiteSettings(context.Background(), openapi.GetSiteSettingsRequestObject{})
	require.NoError(t, err)

	okResp, ok := resp.(openapi.GetSiteSettings200JSONResponse)
	require.True(t, ok)
	assert.Equal(t, "no-cache", okResp.Headers.CacheControl)
	assert.Equal(t, "Pemprov Sulteng", okResp.Body.PortalName)
	assert.Nil(t, okResp.Body.UpdatedBy)
	require.Len(t, okResp.Body.Hotlines, 2)
	assert.Equal(t, "112", okResp.Body.Hotlines[0].Id)
	assert.Equal(t, "119", okResp.Body.Hotlines[1].Id)
}

func TestHandler_UpdateEnforcesAuthAndAdministratorRole(t *testing.T) {
	_, mgr, repo, h := setupSettingsTestTx(t, nil)
	body := validUpdateBody()

	unauthCtx, err := mgr.Load(context.Background(), "")
	require.NoError(t, err)
	resp, err := h.UpdateSiteSettings(unauthCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	_, is401 := resp.(openapi.UpdateSiteSettings401ApplicationProblemPlusJSONResponse)
	assert.True(t, is401)

	opCtx := sessionCtx(t, mgr, testOperatorID, 1)
	resp, err = h.UpdateSiteSettings(opCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	_, is403 := resp.(openapi.UpdateSiteSettings403ApplicationProblemPlusJSONResponse)
	assert.True(t, is403)

	adminCtx := sessionCtx(t, mgr, testAdminID, 1)
	resp, err = h.UpdateSiteSettings(adminCtx, openapi.UpdateSiteSettingsRequestObject{Body: &body})
	require.NoError(t, err)
	okResp, is200 := resp.(openapi.UpdateSiteSettings200JSONResponse)
	require.True(t, is200)
	assert.Equal(t, "Pemprov Sulteng Baru", okResp.PortalName)
	require.NotNil(t, okResp.HelpdeskWhatsapp)
	assert.Equal(t, "628114500112", *okResp.HelpdeskWhatsapp)
	require.NotNil(t, okResp.UpdatedBy)
	assert.Equal(t, "Admin User", okResp.UpdatedBy.DisplayName)
	require.Len(t, okResp.SocialLinks, 1)
	assert.Equal(t, "ig", okResp.SocialLinks[0].Id)

	stored, err := repo.Get(context.Background())
	require.NoError(t, err)
	assert.Equal(t, "Pemprov Sulteng Baru", stored.PortalName)
	require.NotNil(t, stored.UpdatedBy)
	assert.Equal(t, testAdminID, stored.UpdatedBy.ID)
	assert.Equal(t, "Admin User", stored.UpdatedBy.DisplayName)
}
