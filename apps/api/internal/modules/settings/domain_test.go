package settings

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func validInput() UpdateInput {
	hours := "Senin–Jumat, 08:00–16:00 WITA"
	wa := "0811-4500-112"
	maps := "https://maps.google.com/?q=Palu"
	return UpdateInput{
		PortalName:        "  Pemprov Sulteng  ",
		PortalDomain:      "sultengprov.go.id",
		AgencyName:        "Diskominfo Sulteng",
		PortalDescription: "Portal resmi pemerintah provinsi.",
		CopyrightText:     "© 2026 Diskominfo Sulteng",
		OfficeName:        "Kantor Gubernur",
		OfficeAddress:     "Jl. Dr. Sam Ratulangi No. 101, Palu",
		OfficePhone:       "(0451) 421111",
		OfficialEmail:     "  ppid@sultengprov.go.id  ",
		ServiceHoursLabel: &hours,
		HelpdeskWhatsapp:  &wa,
		OfficeMapsURL:     &maps,
		TrustNote:         "Dilindungi UU PDP",
		StandardsNote:     "WCAG 2.2 AA",
		Hotlines: []EmergencyHotline{
			{
				ID:           "medis-119",
				Label:        "Medis",
				ShortLabel:   "Medis",
				Number:       "119",
				Note:         "PSC 119",
				ShowInTopBar: true,
				ShowInFooter: true,
				SortOrder:    2,
			},
			{
				ID:           "darurat-112",
				Label:        "Darurat Terpadu",
				ShortLabel:   "Darurat",
				Number:       "112",
				Note:         "24 Jam",
				ShowInTopBar: true,
				ShowInFooter: true,
				SortOrder:    0,
			},
		},
		SocialLinks: []SocialLink{
			{
				ID:        "ig",
				Platform:  SocialInstagram,
				Label:     "Instagram",
				URL:       "https://instagram.com/pemprovsulteng",
				SortOrder: 1,
			},
		},
	}
}

func TestValidateAndNormalize_SuccessAndNormalization(t *testing.T) {
	got, err := ValidateAndNormalize(validInput())
	require.NoError(t, err)

	assert.Equal(t, "Pemprov Sulteng", got.PortalName)
	assert.Equal(t, "ppid@sultengprov.go.id", got.OfficialEmail)
	require.NotNil(t, got.HelpdeskWhatsapp)
	assert.Equal(t, "628114500112", *got.HelpdeskWhatsapp)
	require.NotNil(t, got.OfficeMapsURL)
	assert.Equal(t, "https://maps.google.com/?q=Palu", *got.OfficeMapsURL)

	require.Len(t, got.Hotlines, 2)
	assert.Equal(t, "darurat-112", got.Hotlines[0].ID)
	assert.Equal(t, HotlineIconPhone, got.Hotlines[0].Icon)
	assert.Equal(t, int32(0), got.Hotlines[0].SortOrder)
	assert.Equal(t, "medis-119", got.Hotlines[1].ID)
	assert.Equal(t, int32(1), got.Hotlines[1].SortOrder)

	require.Len(t, got.SocialLinks, 1)
	assert.Equal(t, SocialIconInstagram, got.SocialLinks[0].Icon)
	assert.Equal(t, int32(0), got.SocialLinks[0].SortOrder)
}

func TestValidateAndNormalize_OptionalBlankBecomesNil(t *testing.T) {
	input := validInput()
	blank := "   "
	input.ServiceHoursLabel = &blank
	input.HelpdeskWhatsapp = &blank
	input.OfficeMapsURL = &blank
	input.SocialLinks = nil

	got, err := ValidateAndNormalize(input)
	require.NoError(t, err)
	assert.Nil(t, got.ServiceHoursLabel)
	assert.Nil(t, got.HelpdeskWhatsapp)
	assert.Nil(t, got.OfficeMapsURL)
	assert.NotNil(t, got.SocialLinks)
	assert.Empty(t, got.SocialLinks)
}

func TestValidateAndNormalize_AllowZeroTopBarAndFooterHotlines(t *testing.T) {
	input := validInput()
	for i := range input.Hotlines {
		input.Hotlines[i].ShowInTopBar = false
		input.Hotlines[i].ShowInFooter = false
	}

	got, err := ValidateAndNormalize(input)
	require.NoError(t, err)
	require.Len(t, got.Hotlines, 2)
}

func TestValidateAndNormalize_Failures(t *testing.T) {
	plusWa := "+62 811 4500 112"
	shortWa := "12345"
	httpURL := "http://maps.example.com"
	badURL := "not-a-url"

	cases := []struct {
		name   string
		mutate func(*UpdateInput)
	}{
		{
			name:   "blank portal name",
			mutate: func(in *UpdateInput) { in.PortalName = "  " },
		},
		{
			name:   "invalid email",
			mutate: func(in *UpdateInput) { in.OfficialEmail = "invalid-email" },
		},
		{
			name:   "email with display name rejected",
			mutate: func(in *UpdateInput) { in.OfficialEmail = "PPID <ppid@sultengprov.go.id>" },
		},
		{
			name:   "invalid office phone characters",
			mutate: func(in *UpdateInput) { in.OfficePhone = "0451-call-me" },
		},
		{
			name:   "whatsapp too short",
			mutate: func(in *UpdateInput) { in.HelpdeskWhatsapp = &shortWa },
		},
		{
			name:   "maps URL must be https",
			mutate: func(in *UpdateInput) { in.OfficeMapsURL = &httpURL },
		},
		{
			name:   "maps URL malformed",
			mutate: func(in *UpdateInput) { in.OfficeMapsURL = &badURL },
		},
		{
			name:   "empty hotlines",
			mutate: func(in *UpdateInput) { in.Hotlines = []EmergencyHotline{} },
		},
		{
			name: "too many top bar hotlines",
			mutate: func(in *UpdateInput) {
				in.Hotlines = []EmergencyHotline{
					{ID: "h1", Label: "A", ShortLabel: "A", Number: "112", ShowInTopBar: true},
					{ID: "h2", Label: "B", ShortLabel: "B", Number: "119", ShowInTopBar: true},
					{ID: "h3", Label: "C", ShortLabel: "C", Number: "115", ShowInTopBar: true},
					{ID: "h4", Label: "D", ShortLabel: "D", Number: "110", ShowInTopBar: true},
				}
			},
		},
		{
			name: "duplicate hotline ID",
			mutate: func(in *UpdateInput) {
				in.Hotlines[1].ID = in.Hotlines[0].ID
			},
		},
		{
			name: "invalid hotline phone",
			mutate: func(in *UpdateInput) {
				in.Hotlines[0].Number = "abc"
			},
		},
		{
			name: "unsupported hotline icon",
			mutate: func(in *UpdateInput) {
				in.Hotlines[0].Icon = HotlineIcon("dragon")
			},
		},
		{
			name: "unsupported social platform",
			mutate: func(in *UpdateInput) {
				in.SocialLinks[0].Platform = SocialPlatform("myspace")
			},
		},
		{
			name: "unsupported social icon",
			mutate: func(in *UpdateInput) {
				in.SocialLinks[0].Icon = SocialIcon("dragon")
			},
		},
		{
			name: "social link must be https",
			mutate: func(in *UpdateInput) {
				in.SocialLinks[0].URL = "http://instagram.com/pemprov"
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			input := validInput()
			tc.mutate(&input)
			_, err := ValidateAndNormalize(input)
			var valErr *ValidationError
			require.ErrorAs(t, err, &valErr)
		})
	}

	t.Run("whatsapp with +62 normalizes cleanly", func(t *testing.T) {
		input := validInput()
		input.HelpdeskWhatsapp = &plusWa
		got, err := ValidateAndNormalize(input)
		require.NoError(t, err)
		require.NotNil(t, got.HelpdeskWhatsapp)
		assert.Equal(t, "628114500112", *got.HelpdeskWhatsapp)
	})
}
