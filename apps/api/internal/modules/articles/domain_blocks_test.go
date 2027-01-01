package articles

import (
	"encoding/json"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func strPtr(s string) *string { return &s }

func validPublishedBase() Article {
	return Article{
		Title:          "Judul Artikel",
		CategoryID:     strPtr("01960000-0000-7000-8000-000000000001"),
		PublishingUnit: strPtr("Biro Administrasi Pimpinan"),
		Status:         StatusPublished,
	}
}

func allTwelveValidBlocks() []Block {
	return []Block{
		{
			ID:   "b-text",
			Type: BlockTypeText,
			Text: &TextBlock{
				IndexLabel:   "01",
				Heading:      "Pembukaan",
				HeadingLevel: intPtr(2),
				Lead:         true,
				DropCap:      true,
				Content:      "<p>Paragraf pertama.</p><p>Paragraf kedua.</p>",
			},
		},
		{
			ID:   "b-quote",
			Type: BlockTypeQuote,
			Quote: &QuoteBlock{
				Quote:       "Kolaborasi adalah kunci.",
				Speaker:     "Nama Pejabat",
				Role:        "Kepala Dinas",
				Institution: "Pemprov Sulteng",
			},
		},
		{
			ID:   "b-callout",
			Type: BlockTypeCallout,
			Callout: &CalloutBlock{
				Tone:    "info",
				Eyebrow: "Catatan",
				Title:   "Informasi Penting",
				Body:    "Isi catatan resmi.",
				Items:   []string{"Poin satu"},
			},
		},
		{
			ID:   "b-list",
			Type: BlockTypeList,
			List: &ListBlock{
				Title:   "Daftar Langkah",
				Ordered: true,
				Items:   []ListItem{{Label: "1", Text: "Siapkan dokumen"}},
			},
		},
		{
			ID:   "b-image",
			Type: BlockTypeImage,
			Image: &ImageBlock{
				Image: MediaImage{
					ID:          "img-1",
					Src:         "/uploads/01960000-0000-7000-8000-000000000002-foto.jpg",
					Alt:         "Foto kegiatan resmi",
					Orientation: "landscape",
				},
				Layout: "wide",
			},
		},
		{
			ID:   "b-grid",
			Type: BlockTypeImageGrid,
			ImageGrid: &ImageGridBlock{
				Title:  "Galeri Foto",
				Layout: "grid-2",
				Items: []MediaImage{
					{ID: "g1", Src: "https://example.go.id/1.jpg", Alt: "Foto 1", Orientation: "landscape"},
					{ID: "g2", Src: "/uploads/g2.jpg", Alt: "Foto 2", Orientation: "square"},
				},
			},
		},
		{
			ID:   "b-carousel",
			Type: BlockTypeImageCarousel,
			ImageCarousel: &ImageCarouselBlock{
				Title: "Dokumentasi Slide",
				Slides: []MediaImage{
					{ID: "s1", Src: "https://example.go.id/s1.jpg", Alt: "Slide 1", Orientation: "portrait"},
				},
			},
		},
		{
			ID:   "b-file",
			Type: BlockTypeFile,
			File: &FileBlock{
				Title: "Lampiran Dokumen",
				Files: []AttachmentFile{
					{
						ID:               "f1",
						Code:             "DOC-01",
						Title:            "Panduan Teknis",
						Format:           "PDF",
						SizeLabel:        "1.2 MB",
						UpdatedAt:        "2026-12-30",
						Unit:             "Biro Hukum",
						Summary:          "Ringkasan dokumen.",
						DownloadFilename: "panduan.pdf",
						DownloadURL:      "/uploads/panduan.pdf",
					},
				},
			},
		},
		{
			ID:   "b-table",
			Type: BlockTypeTable,
			Table: &TableBlock{
				Title: "Rekap Data",
				Columns: []TableColumn{
					{Key: "kab", Label: "Kabupaten"},
					{Key: "jml", Label: "Jumlah", Align: "right", Numeric: true},
				},
				Rows: []map[string]string{{"kab": "Palu", "jml": "10"}},
			},
		},
		{
			ID:   "b-video",
			Type: BlockTypeVideo,
			Video: &VideoBlock{
				Title:       "Video Liputan",
				Caption:     "Dokumentasi lapangan",
				SourceType:  "youtube",
				URL:         "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
				Orientation: "landscape",
				Poster:      "https://example.go.id/poster.jpg",
				PosterAlt:   "Thumbnail video liputan",
				Chapters:    []VideoChapter{{TimeLabel: "00:00", Title: "Pembukaan"}},
			},
		},
		{
			ID:   "b-event",
			Type: BlockTypeEvent,
			Event: &EventBlock{
				Title:    "Agenda Terkait",
				Layout:   "compact",
				EventIDs: []string{"01960000-0000-7000-8000-000000000099"},
			},
		},
		{
			ID:      "b-divider",
			Type:    BlockTypeDivider,
			Divider: &DividerBlock{Label: "Bagian Berikutnya"},
		},
	}
}

func intPtr(v int) *int { return &v }

func TestBlockJSONRoundTripAllTwelveTypes(t *testing.T) {
	blocks := allTwelveValidBlocks()
	raw, err := json.Marshal(blocks)
	require.NoError(t, err)

	decoded, err := ParseBlocksJSON(raw)
	require.NoError(t, err)
	require.Len(t, decoded, 12)
	assert.Equal(t, blocks, decoded)
}

func TestParseBlocksJSONRejectsInvalidStructure(t *testing.T) {
	cases := []struct {
		name string
		raw  string
	}{
		{"invalid json", `{not-json}`},
		{"unknown block type", `[{"id":"x","type":"unknown"}]`},
		{"missing type", `[{"id":"x"}]`},
		{"malformed text field", `[{"id":"x","type":"text","content":123}]`},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := ParseBlocksJSON([]byte(tc.raw))
			require.Error(t, err)
			var valErr ValidationError
			assert.ErrorAs(t, err, &valErr)
		})
	}
}

func TestValidateArticleDraftPermitsIncompleteFields(t *testing.T) {
	art := Article{
		Title:  "Draft Sederhana",
		Status: StatusDraft,
		Blocks: []Block{
			{ID: "b1", Type: BlockTypeText, Text: &TextBlock{Content: ""}},
			{ID: "b2", Type: BlockTypeImage, Image: &ImageBlock{Image: MediaImage{Src: "javascript:bad", Alt: ""}}},
			{ID: "b3", Type: BlockTypeTable, Table: &TableBlock{}},
			{ID: "b4", Type: BlockTypeEvent, Event: &EventBlock{EventIDs: []string{"not-a-uuid"}}},
		},
	}
	assert.NoError(t, validateArticleForSave(art))
}

func TestValidateArticlePublishedRequirements(t *testing.T) {
	t.Run("accepts all 12 valid blocks", func(t *testing.T) {
		art := validPublishedBase()
		art.Blocks = allTwelveValidBlocks()
		assert.NoError(t, validateArticleForSave(art))
	})

	cases := []struct {
		name   string
		mutate func(*Article)
		errSub string
	}{
		{
			name:   "missing category",
			mutate: func(a *Article) { a.CategoryID = nil; a.Blocks = allTwelveValidBlocks() },
			errSub: "categoryId",
		},
		{
			name:   "missing publishingUnit",
			mutate: func(a *Article) { a.PublishingUnit = nil; a.Blocks = allTwelveValidBlocks() },
			errSub: "publishingUnit",
		},
		{
			name:   "blank publishingUnit",
			mutate: func(a *Article) { a.PublishingUnit = strPtr("   "); a.Blocks = allTwelveValidBlocks() },
			errSub: "publishingUnit",
		},
		{
			name:   "nil blocks",
			mutate: func(a *Article) { a.Blocks = nil },
			errSub: "article block",
		},
		{
			name:   "empty blocks",
			mutate: func(a *Article) { a.Blocks = []Block{} },
			errSub: "article block",
		},
		{
			name: "missing block id",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: " ", Type: BlockTypeDivider, Divider: &DividerBlock{}}}
			},
			errSub: "id",
		},
		{
			name: "text empty content",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "t1", Type: BlockTypeText, Text: &TextBlock{Content: ""}}}
			},
			errSub: "content",
		},
		{
			name: "text blank html content",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "t1", Type: BlockTypeText, Text: &TextBlock{Content: "<p><br></p>&nbsp;"}}}
			},
			errSub: "content",
		},
		{
			name: "quote missing speaker",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "q1", Type: BlockTypeQuote, Quote: &QuoteBlock{Quote: "Halo", Role: "Kadis"}}}
			},
			errSub: "speaker",
		},
		{
			name: "quote blank html content",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "q1", Type: BlockTypeQuote, Quote: &QuoteBlock{Quote: "<p><br></p>&nbsp;", Speaker: "Nama", Role: "Kadis"}}}
			},
			errSub: "quote",
		},
		{
			name: "callout invalid tone",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "c1", Type: BlockTypeCallout, Callout: &CalloutBlock{Tone: "danger", Eyebrow: "E", Title: "T", Body: "B"}}}
			},
			errSub: "tone",
		},
		{
			name: "callout blank html body",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "c1", Type: BlockTypeCallout, Callout: &CalloutBlock{Tone: "info", Eyebrow: "E", Title: "T", Body: "<p><br></p>"}}}
			},
			errSub: "body",
		},
		{
			name: "list empty items",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "l1", Type: BlockTypeList, List: &ListBlock{Items: nil}}}
			},
			errSub: "items",
		},
		{
			name: "image http url rejected",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "i1", Type: BlockTypeImage, Image: &ImageBlock{Image: MediaImage{Src: "http://example.com/a.jpg", Alt: "alt", Orientation: "landscape"}}}}
			},
			errSub: "https:// or /uploads/",
		},
		{
			name: "image traversal upload url rejected",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "i1", Type: BlockTypeImage, Image: &ImageBlock{Image: MediaImage{Src: "/uploads/../secret.jpg", Alt: "alt", Orientation: "landscape"}}}}
			},
			errSub: "https:// or /uploads/",
		},
		{
			name: "image missing alt",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "i1", Type: BlockTypeImage, Image: &ImageBlock{Image: MediaImage{Src: "/uploads/a.jpg", Alt: "  ", Orientation: "landscape"}}}}
			},
			errSub: "alt",
		},
		{
			name: "image-grid empty items",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "ig1", Type: BlockTypeImageGrid, ImageGrid: &ImageGridBlock{Items: nil}}}
			},
			errSub: "items",
		},
		{
			name: "image-carousel missing slide alt",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "ic1", Type: BlockTypeImageCarousel, ImageCarousel: &ImageCarouselBlock{Slides: []MediaImage{{Src: "https://example.go.id/s.jpg", Alt: "", Orientation: "landscape"}}}}}
			},
			errSub: "alt",
		},
		{
			name: "file invalid downloadUrl",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "f1", Type: BlockTypeFile, File: &FileBlock{Files: []AttachmentFile{{
					ID: "a", Code: "C1", Title: "T", Format: "PDF", SizeLabel: "1MB", UpdatedAt: "2026-12-30", Unit: "U", Summary: "S", DownloadFilename: "a.pdf", DownloadURL: "javascript:alert(1)",
				}}}}}
			},
			errSub: "downloadUrl",
		},
		{
			name: "file invalid format",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "f1", Type: BlockTypeFile, File: &FileBlock{Files: []AttachmentFile{{
					ID: "a", Code: "C1", Title: "T", Format: "EXE", SizeLabel: "1MB", UpdatedAt: "2026-12-30", Unit: "U", Summary: "S", DownloadFilename: "a.exe", DownloadURL: "/uploads/a.exe",
				}}}}}
			},
			errSub: "format",
		},
		{
			name: "table zero columns",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "tb1", Type: BlockTypeTable, Table: &TableBlock{Title: "Tabel"}}}
			},
			errSub: "columns",
		},
		{
			name: "table duplicate column key",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "tb1", Type: BlockTypeTable, Table: &TableBlock{
					Title:   "Tabel",
					Columns: []TableColumn{{Key: "k", Label: "A"}, {Key: "k", Label: "B"}},
				}}}
			},
			errSub: "duplicate",
		},
		{
			name: "video missing posterAlt",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "v1", Type: BlockTypeVideo, Video: &VideoBlock{
					Title: "Vid", SourceType: "youtube", URL: "https://youtu.be/abc123", Orientation: "landscape", Poster: "https://example.go.id/p.jpg", PosterAlt: "",
				}}}
			},
			errSub: "posterAlt",
		},
		{
			name: "event empty eventIds",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "e1", Type: BlockTypeEvent, Event: &EventBlock{EventIDs: []string{}}}}
			},
			errSub: "eventIds",
		},
		{
			name: "event invalid uuid",
			mutate: func(a *Article) {
				a.Blocks = []Block{{ID: "e1", Type: BlockTypeEvent, Event: &EventBlock{EventIDs: []string{"not-a-uuid"}}}}
			},
			errSub: "UUID",
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			art := validPublishedBase()
			tc.mutate(&art)
			err := validateArticleForSave(art)
			require.Error(t, err)
			var valErr ValidationError
			require.ErrorAs(t, err, &valErr)
			assert.Contains(t, valErr.Detail, tc.errSub)
		})
	}
}
