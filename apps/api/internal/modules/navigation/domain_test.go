package navigation

import (
	"fmt"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func validUpdateInput() UpdateInput {
	return UpdateInput{
		Variant: VariantPriorityRail,
		Cta: NavCta{
			Label:   "  Lapor & PPID  ",
			Href:    "  /ppid#permohonan?src=nav  ",
			Visible: true,
		},
		Menus: []NavMenuItem{
			{
				ID:          "  menu-home  ",
				Label:       "  Beranda  ",
				Href:        "  /  ",
				Type:        MenuTypeLink,
				Visible:     true,
				Description: strPtr("  Halaman utama  "),
				Items:       []NavSubItem{{ID: "should-strip-item", Label: "X", Href: "/x"}},
				Columns:     []NavMegaColumn{{ID: "should-strip-col", Title: "Y"}},
				Spotlight: &NavSpotlight{
					Kicker:      "K",
					Title:       "T",
					Description: "D",
					CtaLabel:    "C",
					Href:        "/c",
				},
			},
			{
				ID:      "menu-info",
				Label:   "Informasi",
				Href:    "/informasi",
				Type:    MenuTypeDropdown,
				Visible: true,
				Items: []NavSubItem{
					{
						ID:          "sub-berita",
						Label:       "  Berita  ",
						Href:        "https://sultengprov.go.id/berita?page=1#top",
						Description: strPtr("  Kabar terbaru  "),
						Badge:       strPtr("  Baru  "),
						Children: []NavNestedChild{
							{ID: "nest-rilis", Label: "  Rilis Pers  ", Href: "http://example.com/rilis"},
						},
					},
				},
				Columns: []NavMegaColumn{{ID: "should-strip-dd-col", Title: "Y"}},
				Spotlight: &NavSpotlight{
					Kicker:      "K",
					Title:       "T",
					Description: "D",
					CtaLabel:    "C",
					Href:        "/c",
				},
			},
			{
				ID:      "menu-layanan",
				Label:   "Layanan",
				Href:    "/layanan",
				Type:    MenuTypeMega,
				Visible: true,
				Items:   []NavSubItem{{ID: "should-strip-mega-item", Label: "X", Href: "/x"}},
				Columns: []NavMegaColumn{
					{
						ID:    "col-warga",
						Title: "  Layanan Warga  ",
						Items: []NavSubItem{
							{
								ID:    "sub-ktp",
								Label: "KTP & Dukcapil",
								Href:  "/layanan/ktp",
								Children: []NavNestedChild{
									{ID: "nest-akta", Label: "Akta Kelahiran", Href: "/layanan/akta"},
								},
							},
						},
					},
				},
				Spotlight: &NavSpotlight{
					Kicker:      "  Sorotan  ",
					Title:       "  Layanan Cepat  ",
					Description: "  Akses layanan prioritas  ",
					CtaLabel:    "  Buka Sekarang  ",
					Href:        "  /layanan/cepat  ",
				},
			},
		},
		Version: 1,
	}
}

func TestValidateAndNormalize_SuccessAndNormalization(t *testing.T) {
	input := validUpdateInput()
	got, err := ValidateAndNormalize(input)
	require.NoError(t, err)

	assert.Equal(t, VariantPriorityRail, got.Variant)
	assert.Equal(t, int32(1), got.Version)
	assert.Equal(t, "Lapor & PPID", got.Cta.Label)
	assert.Equal(t, "/ppid#permohonan?src=nav", got.Cta.Href)
	assert.True(t, got.Cta.Visible)

	require.Len(t, got.Menus, 3)

	link := got.Menus[0]
	assert.Equal(t, "menu-home", link.ID)
	assert.Equal(t, "Beranda", link.Label)
	assert.Equal(t, "/", link.Href)
	require.NotNil(t, link.Description)
	assert.Equal(t, "Halaman utama", *link.Description)
	assert.Nil(t, link.Items)
	assert.Nil(t, link.Columns)
	assert.Nil(t, link.Spotlight)

	dd := got.Menus[1]
	assert.Nil(t, dd.Columns)
	assert.Nil(t, dd.Spotlight)
	require.Len(t, dd.Items, 1)
	assert.Equal(t, "Berita", dd.Items[0].Label)
	require.NotNil(t, dd.Items[0].Description)
	assert.Equal(t, "Kabar terbaru", *dd.Items[0].Description)
	require.NotNil(t, dd.Items[0].Badge)
	assert.Equal(t, "Baru", *dd.Items[0].Badge)
	require.Len(t, dd.Items[0].Children, 1)
	assert.Equal(t, "Rilis Pers", dd.Items[0].Children[0].Label)
	assert.Equal(t, "http://example.com/rilis", dd.Items[0].Children[0].Href)

	mega := got.Menus[2]
	assert.Nil(t, mega.Items)
	require.Len(t, mega.Columns, 1)
	assert.Equal(t, "Layanan Warga", mega.Columns[0].Title)
	require.NotNil(t, mega.Spotlight)
	assert.Equal(t, "Sorotan", mega.Spotlight.Kicker)
	assert.Equal(t, "Layanan Cepat", mega.Spotlight.Title)
	assert.Equal(t, "Akses layanan prioritas", mega.Spotlight.Description)
	assert.Equal(t, "Buka Sekarang", mega.Spotlight.CtaLabel)
	assert.Equal(t, "/layanan/cepat", mega.Spotlight.Href)

	// Caller input must remain unmutated.
	assert.Equal(t, "  Beranda  ", input.Menus[0].Label)
	assert.Len(t, input.Menus[0].Items, 1)
}

func TestValidateAndNormalize_ValidVariantsAndHiddenCta(t *testing.T) {
	input := validUpdateInput()
	input.Variant = VariantEditorialIndex
	input.Cta = NavCta{Label: "   ", Href: "", Visible: false}
	input.Menus = []NavMenuItem{
		{ID: "home", Label: "Beranda", Href: "/", Type: MenuTypeLink, Visible: true},
	}

	got, err := ValidateAndNormalize(input)
	require.NoError(t, err)
	assert.Equal(t, VariantEditorialIndex, got.Variant)
	assert.Equal(t, "", got.Cta.Label)
	assert.Equal(t, "", got.Cta.Href)
	assert.False(t, got.Cta.Visible)
}

func TestValidateAndNormalize_Rejections(t *testing.T) {
	cases := []struct {
		name   string
		mutate func(*UpdateInput)
	}{
		{
			name:   "invalid variant",
			mutate: func(in *UpdateInput) { in.Variant = NavVariantID("floating-pill") },
		},
		{
			name:   "empty menus",
			mutate: func(in *UpdateInput) { in.Menus = []NavMenuItem{} },
		},
		{
			name: "zero visible top-level menus",
			mutate: func(in *UpdateInput) {
				for i := range in.Menus {
					in.Menus[i].Visible = false
				}
			},
		},
		{
			name: "more than 30 top-level menus",
			mutate: func(in *UpdateInput) {
				menus := make([]NavMenuItem, 0, 31)
				for i := range 31 {
					menus = append(menus, NavMenuItem{
						ID:      fmt.Sprintf("m-%d", i),
						Label:   fmt.Sprintf("Menu %d", i),
						Href:    "/",
						Type:    MenuTypeLink,
						Visible: true,
					})
				}
				in.Menus = menus
			},
		},
		{
			name:   "invalid menu type",
			mutate: func(in *UpdateInput) { in.Menus[0].Type = NavMenuType("accordion") },
		},
		{
			name:   "empty menu id",
			mutate: func(in *UpdateInput) { in.Menus[0].ID = "   " },
		},
		{
			name:   "empty menu label",
			mutate: func(in *UpdateInput) { in.Menus[0].Label = "   " },
		},
		{
			name:   "duplicate top-level menu id",
			mutate: func(in *UpdateInput) { in.Menus[1].ID = "menu-home" },
		},
		{
			name:   "duplicate id across menu and dropdown item",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].ID = "menu-home" },
		},
		{
			name:   "duplicate id across mega column and nested child",
			mutate: func(in *UpdateInput) { in.Menus[2].Columns[0].Items[0].Children[0].ID = "col-warga" },
		},
		{
			name:   "empty dropdown item id",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].ID = "" },
		},
		{
			name:   "empty dropdown item label",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].Label = "  " },
		},
		{
			name:   "empty mega column id",
			mutate: func(in *UpdateInput) { in.Menus[2].Columns[0].ID = "" },
		},
		{
			name:   "empty mega column title",
			mutate: func(in *UpdateInput) { in.Menus[2].Columns[0].Title = "  " },
		},
		{
			name:   "empty nested child label",
			mutate: func(in *UpdateInput) { in.Menus[2].Columns[0].Items[0].Children[0].Label = "" },
		},
		{
			name:   "depth exceeds 3 on dropdown nested child",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].Children[0].HasChildren = true },
		},
		{
			name:   "depth exceeds 3 on mega column nested child",
			mutate: func(in *UpdateInput) { in.Menus[2].Columns[0].Items[0].Children[0].HasChildren = true },
		},
		{
			name:   "empty spotlight field when spotlight present",
			mutate: func(in *UpdateInput) { in.Menus[2].Spotlight.Title = "   " },
		},
		{
			name:   "visible cta with empty label",
			mutate: func(in *UpdateInput) { in.Cta.Label = "   " },
		},
		{
			name:   "visible cta with empty href",
			mutate: func(in *UpdateInput) { in.Cta.Href = "   " },
		},
		{
			name:   "visible cta with invalid non-empty href",
			mutate: func(in *UpdateInput) { in.Cta.Href = "javascript:alert(1)" },
		},
		{
			name: "hidden cta with unsafe non-empty href",
			mutate: func(in *UpdateInput) {
				in.Cta.Visible = false
				in.Cta.Href = "javascript:alert(1)"
			},
		},
		{
			name:   "javascript href on menu",
			mutate: func(in *UpdateInput) { in.Menus[0].Href = "javascript:alert(1)" },
		},
		{
			name:   "data href on sub-item",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].Href = "data:text/html,<script>alert(1)</script>" },
		},
		{
			name:   "vbscript href on nested child",
			mutate: func(in *UpdateInput) { in.Menus[1].Items[0].Children[0].Href = "vbscript:msgbox(1)" },
		},
		{
			name:   "protocol-relative href on spotlight",
			mutate: func(in *UpdateInput) { in.Menus[2].Spotlight.Href = "//evil.example.com/phish" },
		},
		{
			name:   "malformed external url",
			mutate: func(in *UpdateInput) { in.Menus[0].Href = "https://[::1" },
		},
		{
			name:   "https url without host",
			mutate: func(in *UpdateInput) { in.Menus[0].Href = "https:///only-path" },
		},
		{
			name:   "relative path without leading slash",
			mutate: func(in *UpdateInput) { in.Menus[0].Href = "profil" },
		},
		{
			name:   "empty href on menu",
			mutate: func(in *UpdateInput) { in.Menus[0].Href = "" },
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			input := validUpdateInput()
			tc.mutate(&input)
			_, err := ValidateAndNormalize(input)
			var valErr *ValidationError
			require.ErrorAs(t, err, &valErr)
		})
	}
}
