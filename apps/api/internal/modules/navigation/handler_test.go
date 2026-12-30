package navigation

import (
	"context"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/session"
)

type fakeRepo struct {
	data PortalNavigation
}

func (r *fakeRepo) Get(_ context.Context) (PortalNavigation, error) {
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

func strPtr(s string) *string { return &s }

func seededNavigation() PortalNavigation {
	return PortalNavigation{
		Variant: VariantPriorityRail,
		Cta: NavCta{
			Label:   "Lapor & PPID",
			Href:    "/ppid#permohonan",
			Visible: true,
		},
		Menus: []NavMenuItem{
			{
				ID:          "menu-profil",
				Label:       "Profil & Daerah",
				Href:        "/profil",
				Type:        MenuTypeMega,
				Visible:     true,
				Description: strPtr("Struktur kepemimpinan."),
				Columns: []NavMegaColumn{
					{
						ID:    "col-profil",
						Title: "Pemerintahan",
						Items: []NavSubItem{
							{
								ID:    "sub-pimpinan",
								Label: "Gubernur",
								Href:  "/profil",
								Badge: strPtr("Utama"),
								Children: []NavNestedChild{
									{ID: "nest-gub", Label: "Profil Gubernur", Href: "/profil"},
								},
							},
						},
					},
				},
				Spotlight: &NavSpotlight{
					Kicker:      "Direktori",
					Title:       "Temukan OPD",
					Description: "Akses kontak resmi.",
					CtaLabel:    "Buka Profil",
					Href:        "/profil",
				},
			},
			{
				ID:      "menu-hidden",
				Label:   "Menu Tersembunyi",
				Href:    "/hidden",
				Type:    MenuTypeLink,
				Visible: false,
			},
			{
				ID:      "menu-beranda",
				Label:   "Beranda",
				Href:    "/",
				Type:    MenuTypeLink,
				Visible: true,
			},
		},
		Version:   3,
		UpdatedAt: time.Date(2026, 12, 30, 12, 0, 0, 0, time.UTC),
		UpdatedBy: &Actor{
			ID:          "01950000-0000-7000-8000-000000000001",
			DisplayName: "Portal Administrator",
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

func TestHandler_GetPublicNavigationFiltersHiddenMenusAndSetsNoCache(t *testing.T) {
	mgr := scs.New()
	repo := &fakeRepo{data: seededNavigation()}
	h := NewHandler(NewService(repo, &fakeStaffReader{}), mgr)

	resp, err := h.GetPublicNavigation(context.Background(), openapi.GetPublicNavigationRequestObject{})
	require.NoError(t, err)

	okResp, ok := resp.(openapi.GetPublicNavigation200JSONResponse)
	require.True(t, ok)
	assert.Equal(t, "no-cache", okResp.Headers.CacheControl)
	assert.Equal(t, openapi.PriorityRail, okResp.Body.Variant)
	assert.Equal(t, "Lapor & PPID", okResp.Body.Cta.Label)
	assert.Equal(t, "/ppid#permohonan", okResp.Body.Cta.Href)
	assert.True(t, okResp.Body.Cta.Visible)
	require.Len(t, okResp.Body.Menus, 2)
	assert.Equal(t, "menu-profil", okResp.Body.Menus[0].Id)
	assert.Equal(t, "menu-beranda", okResp.Body.Menus[1].Id)
	require.NotNil(t, okResp.Body.Menus[0].Columns)
	require.Len(t, *okResp.Body.Menus[0].Columns, 1)
	assert.Equal(t, "Utama", *(*okResp.Body.Menus[0].Columns)[0].Items[0].Badge)
	require.NotNil(t, okResp.Body.Menus[0].Spotlight)
	assert.Equal(t, "Direktori", okResp.Body.Menus[0].Spotlight.Kicker)
}

func TestHandler_GetAdminNavigationEnforcesAuthAndReturnsFullTree(t *testing.T) {
	const (
		adminID               = "01950000-0000-7000-8000-000000000001"
		editorID              = "01950000-0000-7000-8000-000000000002"
		operatorID            = "01950000-0000-7000-8000-000000000003"
		passwordChangeAdminID = "01950000-0000-7000-8000-000000000004"
	)

	mgr := scs.New()
	repo := &fakeRepo{data: seededNavigation()}
	staffReader := &fakeStaffReader{
		members: map[string]StaffIdentity{
			adminID:               {ID: adminID, IsActive: true, SessionVersion: 1, Roles: []string{"administrator"}},
			editorID:              {ID: editorID, IsActive: true, SessionVersion: 1, Roles: []string{"editor"}},
			operatorID:            {ID: operatorID, IsActive: true, SessionVersion: 1, Roles: []string{"operator"}},
			passwordChangeAdminID: {ID: passwordChangeAdminID, IsActive: true, MustChangePassword: true, SessionVersion: 1, Roles: []string{"administrator"}},
		},
	}
	h := NewHandler(NewService(repo, staffReader), mgr)

	t.Run("unauthenticated returns 401", func(t *testing.T) {
		unauthCtx, err := mgr.Load(context.Background(), "")
		require.NoError(t, err)
		resp, err := h.GetAdminNavigation(unauthCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		_, is401 := resp.(openapi.GetAdminNavigation401ApplicationProblemPlusJSONResponse)
		assert.True(t, is401)
	})

	t.Run("non-administrator returns 403", func(t *testing.T) {
		for _, id := range []string{editorID, operatorID} {
			ctx := sessionCtx(t, mgr, id, 1)
			resp, err := h.GetAdminNavigation(ctx, openapi.GetAdminNavigationRequestObject{})
			require.NoError(t, err)
			_, is403 := resp.(openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse)
			assert.True(t, is403)
		}
	})

	t.Run("administrator receives full tree with hidden menus and metadata", func(t *testing.T) {
		adminCtx := sessionCtx(t, mgr, adminID, 1)
		resp, err := h.GetAdminNavigation(adminCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		okResp, is200 := resp.(openapi.GetAdminNavigation200JSONResponse)
		require.True(t, is200)
		assert.Equal(t, openapi.PriorityRail, okResp.Variant)
		assert.Equal(t, int32(3), okResp.Version)
		assert.Equal(t, time.Date(2026, 12, 30, 12, 0, 0, 0, time.UTC), okResp.UpdatedAt)
		require.Len(t, okResp.Menus, 3)
		assert.Equal(t, "menu-hidden", okResp.Menus[1].Id)
		assert.False(t, okResp.Menus[1].Visible)
		require.NotNil(t, okResp.UpdatedBy)
		assert.Equal(t, adminID, okResp.UpdatedBy.Id.String())
		assert.Equal(t, "Portal Administrator", okResp.UpdatedBy.DisplayName)
	})

	t.Run("password_change_required returns 403", func(t *testing.T) {
		ctx := sessionCtx(t, mgr, passwordChangeAdminID, 1)
		resp, err := h.GetAdminNavigation(ctx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		prob403, is403 := resp.(openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse)
		require.True(t, is403)
		assert.Equal(t, int32(403), prob403.Status)
		assert.Equal(t, "https://gov-portal.local/problems/password-change-required", prob403.Type)
	})

	t.Run("initial seeded state returns updatedBy null", func(t *testing.T) {
		initial := seededNavigation()
		initial.Version = 1
		initial.UpdatedBy = nil
		initialHandler := NewHandler(NewService(&fakeRepo{data: initial}, staffReader), mgr)

		adminCtx := sessionCtx(t, mgr, adminID, 1)
		resp, err := initialHandler.GetAdminNavigation(adminCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		okResp, is200 := resp.(openapi.GetAdminNavigation200JSONResponse)
		require.True(t, is200)
		assert.Equal(t, int32(1), okResp.Version)
		assert.Nil(t, okResp.UpdatedBy)
	})
}
