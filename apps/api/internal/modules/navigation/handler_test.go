package navigation

import (
	"context"
	"encoding/json"
	"testing"

	"github.com/alexedwards/scs/v2"
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/session"
)

const (
	testAdminID               = "01950000-0000-7000-8000-000000000001"
	testEditorID              = "01950000-0000-7000-8000-000000000002"
	testOperatorID            = "01950000-0000-7000-8000-000000000003"
	testPasswordChangeAdminID = "01950000-0000-7000-8000-000000000004"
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

func newTestStaffReader() *fakeStaffReader {
	return &fakeStaffReader{
		members: map[string]StaffIdentity{
			testAdminID:               {ID: testAdminID, IsActive: true, SessionVersion: 1, Roles: []string{"administrator"}},
			testEditorID:              {ID: testEditorID, IsActive: true, SessionVersion: 1, Roles: []string{"editor"}},
			testOperatorID:            {ID: testOperatorID, IsActive: true, SessionVersion: 1, Roles: []string{"operator"}},
			testPasswordChangeAdminID: {ID: testPasswordChangeAdminID, IsActive: true, MustChangePassword: true, SessionVersion: 1, Roles: []string{"administrator"}},
		},
	}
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
		Version: 3,
	}
}

func setupNavTestTx(t *testing.T, updatedBy *string) (pgx.Tx, *scs.SessionManager, *PostgresRepository, *Handler) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	_, err = tx.Exec(ctx, `
		INSERT INTO staff_members (id, email, display_name, is_active, must_change_password, session_version)
		VALUES ($1, 'nav-test-admin@gov.local', 'Portal Administrator', TRUE, FALSE, 1)
		ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name
	`, testAdminID)
	require.NoError(t, err)

	seed := seededNavigation()
	ctaJSON, err := json.Marshal(seed.Cta)
	require.NoError(t, err)
	menusJSON, err := json.Marshal(seed.Menus)
	require.NoError(t, err)

	_, err = tx.Exec(ctx, `
		UPDATE portal_navigation
		SET variant = $1, cta = $2, menus = $3, version = $4, updated_by = $5
		WHERE id = 1
	`, string(seed.Variant), ctaJSON, menusJSON, seed.Version, updatedBy)
	require.NoError(t, err)

	mgr := scs.New()
	repo := NewRepository(tx)
	h := NewHandler(NewService(repo), mgr, platformauth.NewSessionAuthenticator(newTestStaffReader()))
	return tx, mgr, repo, h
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
	adminID := testAdminID
	_, _, _, h := setupNavTestTx(t, &adminID)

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
	t.Run("unauthenticated returns 401", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		unauthCtx, err := mgr.Load(context.Background(), "")
		require.NoError(t, err)
		resp, err := h.GetAdminNavigation(unauthCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		_, is401 := resp.(openapi.GetAdminNavigation401ApplicationProblemPlusJSONResponse)
		assert.True(t, is401)
	})

	t.Run("non-administrator returns 403", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		for _, id := range []string{testEditorID, testOperatorID} {
			ctx := sessionCtx(t, mgr, id, 1)
			resp, err := h.GetAdminNavigation(ctx, openapi.GetAdminNavigationRequestObject{})
			require.NoError(t, err)
			_, is403 := resp.(openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse)
			assert.True(t, is403)
		}
	})

	t.Run("administrator receives full tree with hidden menus and metadata", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		adminCtx := sessionCtx(t, mgr, testAdminID, 1)
		resp, err := h.GetAdminNavigation(adminCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		okResp, is200 := resp.(openapi.GetAdminNavigation200JSONResponse)
		require.True(t, is200)
		assert.Equal(t, openapi.PriorityRail, okResp.Variant)
		assert.Equal(t, int32(3), okResp.Version)
		assert.False(t, okResp.UpdatedAt.IsZero())
		require.Len(t, okResp.Menus, 3)
		assert.Equal(t, "menu-hidden", okResp.Menus[1].Id)
		assert.False(t, okResp.Menus[1].Visible)
		require.NotNil(t, okResp.UpdatedBy)
		assert.Equal(t, testAdminID, okResp.UpdatedBy.Id.String())
		assert.Equal(t, "Portal Administrator", okResp.UpdatedBy.DisplayName)
	})

	t.Run("password_change_required returns 403", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		ctx := sessionCtx(t, mgr, testPasswordChangeAdminID, 1)
		resp, err := h.GetAdminNavigation(ctx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		prob403, is403 := resp.(openapi.GetAdminNavigation403ApplicationProblemPlusJSONResponse)
		require.True(t, is403)
		assert.Equal(t, int32(403), prob403.Status)
		assert.Equal(t, "https://gov-portal.local/problems/password-change-required", prob403.Type)
	})

	t.Run("initial state with null updated_by returns updatedBy null", func(t *testing.T) {
		_, mgr, _, h := setupNavTestTx(t, nil)
		adminCtx := sessionCtx(t, mgr, testAdminID, 1)
		resp, err := h.GetAdminNavigation(adminCtx, openapi.GetAdminNavigationRequestObject{})
		require.NoError(t, err)
		okResp, is200 := resp.(openapi.GetAdminNavigation200JSONResponse)
		require.True(t, is200)
		assert.Equal(t, int32(3), okResp.Version)
		assert.Nil(t, okResp.UpdatedBy)
	})
}

func validUpdateBody(version int32) openapi.UpdatePortalNavigationRequest {
	return openapi.UpdatePortalNavigationRequest{
		Variant: openapi.EditorialIndex,
		Cta: openapi.NavCta{
			Label:   "  Hubungi Kami  ",
			Href:    "  /kontak  ",
			Visible: true,
		},
		Menus: []openapi.NavMenuItem{
			{
				Id:      "menu-beranda",
				Label:   "  Beranda  ",
				Href:    "/",
				Type:    openapi.Link,
				Visible: true,
				Items: &[]openapi.NavSubItem{
					{Id: "strip-me", Label: "X", Href: "/x"},
				},
			},
			{
				Id:      "menu-arsip",
				Label:   "Arsip",
				Href:    "/arsip",
				Type:    openapi.Link,
				Visible: false,
			},
		},
		Version: version,
	}
}

func TestHandler_UpdateAdminNavigation(t *testing.T) {
	t.Run("unauthenticated returns 401", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		unauthCtx, err := mgr.Load(context.Background(), "")
		require.NoError(t, err)
		body := validUpdateBody(3)
		resp, err := h.UpdateAdminNavigation(unauthCtx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
		require.NoError(t, err)
		_, is401 := resp.(openapi.UpdateAdminNavigation401ApplicationProblemPlusJSONResponse)
		assert.True(t, is401)
	})

	t.Run("non-administrator returns 403", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		body := validUpdateBody(3)
		for _, id := range []string{testEditorID, testOperatorID} {
			ctx := sessionCtx(t, mgr, id, 1)
			resp, err := h.UpdateAdminNavigation(ctx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
			require.NoError(t, err)
			_, is403 := resp.(openapi.UpdateAdminNavigation403ApplicationProblemPlusJSONResponse)
			assert.True(t, is403)
		}
	})

	t.Run("password_change_required returns 403", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, _, h := setupNavTestTx(t, &adminID)
		body := validUpdateBody(3)
		ctx := sessionCtx(t, mgr, testPasswordChangeAdminID, 1)
		resp, err := h.UpdateAdminNavigation(ctx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
		require.NoError(t, err)
		prob, is403 := resp.(openapi.UpdateAdminNavigation403ApplicationProblemPlusJSONResponse)
		require.True(t, is403)
		assert.Equal(t, int32(403), prob.Status)
		assert.Equal(t, "https://gov-portal.local/problems/password-change-required", prob.Type)
	})

	t.Run("valid update persists normalized tree, increments version, sets updatedBy and updatedAt", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, repo, h := setupNavTestTx(t, &adminID)
		body := validUpdateBody(3)
		ctx := sessionCtx(t, mgr, testAdminID, 1)
		resp, err := h.UpdateAdminNavigation(ctx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
		require.NoError(t, err)
		okResp, is200 := resp.(openapi.UpdateAdminNavigation200JSONResponse)
		require.True(t, is200)
		assert.Equal(t, openapi.EditorialIndex, okResp.Variant)
		assert.Equal(t, "Hubungi Kami", okResp.Cta.Label)
		assert.Equal(t, "/kontak", okResp.Cta.Href)
		assert.Equal(t, int32(4), okResp.Version)
		assert.False(t, okResp.UpdatedAt.IsZero())
		require.NotNil(t, okResp.UpdatedBy)
		assert.Equal(t, testAdminID, okResp.UpdatedBy.Id.String())
		assert.Equal(t, "Portal Administrator", okResp.UpdatedBy.DisplayName)
		require.Len(t, okResp.Menus, 2)
		assert.Equal(t, "Beranda", okResp.Menus[0].Label)
		assert.Nil(t, okResp.Menus[0].Items)

		stored, err := repo.Get(context.Background())
		require.NoError(t, err)
		assert.Equal(t, int32(4), stored.Version)
		assert.Equal(t, VariantEditorialIndex, stored.Variant)
	})

	t.Run("stale version returns 409 conflict without overwriting newer data", func(t *testing.T) {
		adminID := testAdminID
		_, mgr, repo, h := setupNavTestTx(t, &adminID)
		body := validUpdateBody(2)
		ctx := sessionCtx(t, mgr, testAdminID, 1)
		resp, err := h.UpdateAdminNavigation(ctx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
		require.NoError(t, err)
		prob, is409 := resp.(openapi.UpdateAdminNavigation409ApplicationProblemPlusJSONResponse)
		require.True(t, is409)
		assert.Equal(t, int32(409), prob.Status)
		assert.Equal(t, "https://gov-portal.local/problems/conflict", prob.Type)

		stored, err := repo.Get(context.Background())
		require.NoError(t, err)
		assert.Equal(t, int32(3), stored.Version)
		assert.Equal(t, VariantPriorityRail, stored.Variant)
	})

	t.Run("invalid payloads return 422 problem details", func(t *testing.T) {
		cases := []struct {
			name   string
			mutate func(*openapi.UpdatePortalNavigationRequest)
		}{
			{
				name:   "bad variant",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) { req.Variant = openapi.NavVariantId("unknown") },
			},
			{
				name: "zero visible menus",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					for i := range req.Menus {
						req.Menus[i].Visible = false
					}
				},
			},
			{
				name: "duplicate ids",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					req.Menus[1].Id = req.Menus[0].Id
				},
			},
			{
				name: "unsafe javascript url",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					req.Menus[0].Href = "javascript:alert(1)"
				},
			},
			{
				name: "unsafe data url",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					req.Menus[0].Href = "data:text/html,hi"
				},
			},
			{
				name: "visible cta with empty label",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					req.Cta.Label = "   "
				},
			},
			{
				name: "visible cta with invalid non-empty href",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					req.Cta.Href = "javascript:alert(1)"
				},
			},
			{
				name: "depth exceeds 3",
				mutate: func(req *openapi.UpdatePortalNavigationRequest) {
					deepChildren := []map[string]any{
						{"id": "level-4", "label": "Too Deep", "href": "/deep"},
					}
					req.Menus = []openapi.NavMenuItem{
						{
							Id:      "menu-dd",
							Label:   "Info",
							Href:    "/info",
							Type:    openapi.Dropdown,
							Visible: true,
							Items: &[]openapi.NavSubItem{
								{
									Id:    "sub-1",
									Label: "Sub",
									Href:  "/sub",
									Children: &[]openapi.NavNestedChild{
										{
											Id:       "nest-1",
											Label:    "Nested",
											Href:     "/nested",
											Children: &deepChildren,
										},
									},
								},
							},
						},
					}
				},
			},
		}

		for _, tc := range cases {
			t.Run(tc.name, func(t *testing.T) {
				adminID := testAdminID
				_, mgr, repo, h := setupNavTestTx(t, &adminID)
				body := validUpdateBody(3)
				tc.mutate(&body)
				ctx := sessionCtx(t, mgr, testAdminID, 1)
				resp, err := h.UpdateAdminNavigation(ctx, openapi.UpdateAdminNavigationRequestObject{Body: &body})
				require.NoError(t, err)
				prob, is422 := resp.(openapi.UpdateAdminNavigation422ApplicationProblemPlusJSONResponse)
				require.True(t, is422)
				assert.Equal(t, int32(422), prob.Status)
				assert.Equal(t, "https://gov-portal.local/problems/validation-error", prob.Type)

				stored, err := repo.Get(context.Background())
				require.NoError(t, err)
				assert.Equal(t, int32(3), stored.Version)
			})
		}
	})
}
