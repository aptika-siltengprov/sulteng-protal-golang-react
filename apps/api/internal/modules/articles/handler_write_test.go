package articles_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/richtext"
)

func TestArticlesRBAC(t *testing.T) {
	env := setupArticlesTestServer(t)

	rec := doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, nil)
	assert.Equal(t, http.StatusUnauthorized, rec.Code)

	opCookie, _ := env.loginAsRole("op-articles@gov.local", "operator")
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, opCookie)
	assert.Equal(t, http.StatusForbidden, rec.Code)

	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Blocked",
	}, opCookie)
	assert.Equal(t, http.StatusForbidden, rec.Code)

	edCookie, _ := env.loginAsRole("ed-articles@gov.local", "editor")
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles", nil, edCookie)
	assert.Equal(t, http.StatusOK, rec.Code)
}

func TestArticlesLifecycleAndValidation(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-life@gov.local", "administrator")
	edCookie, _ := env.loginAsRole("ed-life@gov.local", "editor")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Lifecycle",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var cat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &cat))

	// Draft without blocks succeeds and auto-generates normalized slug.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "  Pengumuman Layanan Publik 2026! ",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)

	var draft openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draft))
	assert.Equal(t, "pengumuman-layanan-publik-2026", draft.Slug)
	assert.Equal(t, openapi.ArticleStatus("draft"), draft.Status)
	assert.Nil(t, draft.PublishedAt)

	// Draft article is hidden from public list and slug lookup.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var publicList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &publicList))
	assert.Empty(t, publicList.Items)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusNotFound, rec.Code)

	// Duplicate slug fails with 409.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Another",
		"slug":  "Pengumuman Layanan Publik 2026",
	}, edCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Publishing without blocks fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Invalid coverImageUrl scheme fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"coverImageUrl": "javascript:alert(1)",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publish with blocks, categoryId, and publishingUnit sets publishedAt.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi pengumuman lengkap.</p>"}},
		"categoryId":     cat.Id.String(),
		"publishingUnit": "Biro Administrasi Pimpinan",
		"coverImageUrl":  "https://example.com/cover.jpg",
		"status":         "published",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var published openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &published))
	require.NotNil(t, published.PublishedAt)
	firstPublishedAt := *published.PublishedAt

	// Unpublish then republish preserves publishedAt.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "draft",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "published",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var republished openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &republished))
	require.NotNil(t, republished.PublishedAt)
	assert.True(t, firstPublishedAt.Equal(*republished.PublishedAt))

	// Archive keeps status and blocks status change while allowing metadata edit.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+draft.Id.String()+"/archive", nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	var archived openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &archived))
	assert.NotNil(t, archived.ArchivedAt)
	assert.Equal(t, openapi.ArticleStatus("published"), archived.Status)

	// Archived slug is still reserved.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Reused Slug",
		"slug":  draft.Slug,
	}, edCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Status change blocked while archived.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "draft",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Metadata edit allowed while archived.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"excerpt": "Ringkasan diperbarui",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Public slug returns 404 while archived.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusNotFound, rec.Code)

	// Restore returns preserved published status and makes article public again.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+draft.Id.String()+"/restore", nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var restored openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &restored))
	assert.Nil(t, restored.ArchivedAt)
	assert.Equal(t, openapi.ArticleStatus("published"), restored.Status)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+draft.Slug, nil, nil)
	assert.Equal(t, http.StatusOK, rec.Code)
}

func TestArticlesTaxonomyAndCombinedUsage(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-art@gov.local", "administrator")

	// Create article category, event category, and shared tag.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Utama",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var articleCat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &articleCat))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Workshop",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var eventCat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &eventCat))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Digitalisasi",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var sharedTag openapi.Tag
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &sharedTag))

	// Reject event-scoped category on article.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "Wrong Cat",
		"categoryId": eventCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Create article with article category + shared tag.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "Artikel Digital",
		"excerpt":        "Ringkasan digital",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi artikel digital.</p>"}},
		"publishingUnit": "Diskominfo Sulteng",
		"categoryId":     articleCat.Id.String(),
		"tagIds":         []string{sharedTag.Id.String()},
		"status":         "published",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var createdArticle openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &createdArticle))

	// Create event with same shared tag to verify combined usage count.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Event Digital",
		"startsAt": "2026-12-30T09:00:00Z",
		"tagIds":   []string{sharedTag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)

	// Shared tag usage count sums events (1) + articles (1) = 2.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/tags", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var tagsResp openapi.TagListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &tagsResp))
	var foundTag *openapi.Tag
	for i := range tagsResp.Items {
		if tagsResp.Items[i].Id == sharedTag.Id {
			foundTag = &tagsResp.Items[i]
		}
	}
	require.NotNil(t, foundTag)
	assert.Equal(t, int64(2), foundTag.UsageCount)

	// Article category and shared tag cannot be deleted while referenced.
	rec = doJSON(env.router, http.MethodDelete, "/api/v1/categories/"+articleCat.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)
	rec = doJSON(env.router, http.MethodDelete, "/api/v1/tags/"+sharedTag.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, rec.Code)

	// Archive category & tag, verify existing article can still keep them on edit.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories/"+articleCat.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	rec = doJSON(env.router, http.MethodPost, "/api/v1/tags/"+sharedTag.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// New article cannot use archived category or tag.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "Blocked Cat",
		"categoryId": articleCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Blocked Tag",
		"tagIds": []string{sharedTag.Id.String()},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Existing article keeps archived category and tag when unchanged.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+createdArticle.Id.String(), map[string]any{
		"title":      "Artikel Digital Updated",
		"categoryId": articleCat.Id.String(),
		"tagIds":     []string{sharedTag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Public filter by unknown category/tag returns empty paginated list.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?categorySlug=does-not-exist", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var emptyResp openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &emptyResp))
	assert.Empty(t, emptyResp.Items)
	assert.Equal(t, int64(0), emptyResp.TotalItems)

	// Public filter by existing categorySlug returns the published article.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?categorySlug="+articleCat.Slug+"&tagSlug="+sharedTag.Slug, nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var filtered openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &filtered))
	require.Len(t, filtered.Items, 1)
	assert.Equal(t, createdArticle.Id, filtered.Items[0].Id)

	// Admin list search matches excerpt.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?search=Ringkasan+digital", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminList))
	require.Len(t, adminList.Items, 1)
	assert.Equal(t, createdArticle.Id, adminList.Items[0].Id)
}

func TestArticlesRichTextSanitization(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-rich@gov.local", "administrator")
	edCookie, _ := env.loginAsRole("ed-rich@gov.local", "editor")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Sanitize",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var cat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &cat))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Draft Empty HTML",
		"blocks": []map[string]any{{"id": "t1", "type": "text", "content": "<p></p><p>&nbsp;</p>"}},
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var draft openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draft))
	require.Len(t, draft.Blocks, 1)
	draftText, err := draft.Blocks[0].AsArticleTextBlock()
	require.NoError(t, err)
	assert.Equal(t, "", draftText.Content)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"blocks": []map[string]any{{"id": "t1", "type": "text", "content": "<p><br></p><p>&nbsp;</p>"}},
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "Script Only Publish",
		"blocks":         []map[string]any{{"id": "t1", "type": "text", "content": "<script>alert(1)</script><img src='https://example.com/x.png'/>"}},
		"categoryId":     cat.Id.String(),
		"publishingUnit": "Biro Hukum",
		"status":         "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	oversized := "<p>" + strings.Repeat("x", richtext.MaxBytes) + "</p>"
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Oversized Content",
		"blocks": []map[string]any{{"id": "t1", "type": "text", "content": oversized}},
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	dirty := `<h1>Bad H1</h1><h2>Good H2</h2><p style="color:red" onclick="evil()">Read <a href="https://example.go.id">more</a> or <a href="mailto:hi@example.go.id">email</a>.</p><script>alert(1)</script><iframe src="https://evil.example"></iframe>`
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "Sanitized Article",
		"blocks":         []map[string]any{{"id": "t1", "type": "text", "content": dirty}},
		"categoryId":     cat.Id.String(),
		"publishingUnit": "Biro Hukum",
		"status":         "published",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var sanitized openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &sanitized))
	require.Len(t, sanitized.Blocks, 1)
	sanText, err := sanitized.Blocks[0].AsArticleTextBlock()
	require.NoError(t, err)
	assert.NotContains(t, sanText.Content, "<h1")
	assert.NotContains(t, sanText.Content, "<script")
	assert.NotContains(t, sanText.Content, "<iframe")
	assert.NotContains(t, sanText.Content, "onclick")
	assert.NotContains(t, sanText.Content, "style=")
	assert.Contains(t, sanText.Content, "<h2>Good H2</h2>")
	assert.Contains(t, sanText.Content, `<a href="https://example.go.id" rel="noopener noreferrer" target="_blank">more</a>`)
	assert.Contains(t, sanText.Content, `<a href="mailto:hi@example.go.id" rel="noopener noreferrer">email</a>`)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+sanitized.Id.String(), map[string]any{
		"blocks": []map[string]any{{"id": "t1", "type": "text", "content": oversized}},
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+sanitized.Id.String(), map[string]any{
		"blocks": []map[string]any{{"id": "t1", "type": "text", "content": `<p><a href="javascript:alert(1)">Unsafe</a> <strong>Updated</strong></p>`}},
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var updated openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &updated))
	require.Len(t, updated.Blocks, 1)
	updText, err := updated.Blocks[0].AsArticleTextBlock()
	require.NoError(t, err)
	assert.Equal(t, `<p>Unsafe <strong>Updated</strong></p>`, updText.Content)
}

func TestArticlesMetadataAndBlocks(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-blocks@gov.local", "administrator")
	edCookie, _ := env.loginAsRole("ed-blocks@gov.local", "editor")
	opCookie, _ := env.loginAsRole("op-blocks@gov.local", "operator")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Blocks",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var cat openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &cat))

	// Draft with only title returns defaults for new metadata and empty blocks array.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Draft Kosong Blocks",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var minimal openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &minimal))
	assert.Nil(t, minimal.PublishingUnit)
	assert.Nil(t, minimal.CoverImageAlt)
	assert.False(t, minimal.Featured)
	assert.NotNil(t, minimal.Blocks)
	assert.Empty(t, minimal.Blocks)

	// Draft with incomplete blocks succeeds.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+minimal.Id.String(), map[string]any{
		"blocks": []map[string]any{
			{"id": "t-draft", "type": "text", "content": ""},
			{"id": "i-draft", "type": "image", "image": map[string]any{"id": "img-1", "src": "", "alt": "", "orientation": "landscape"}},
		},
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Unknown block type rejected even for draft with RFC 9457 Problem Details.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+minimal.Id.String(), map[string]any{
		"blocks": []map[string]any{
			{"id": "bad", "type": "nonexistent"},
		},
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), "application/problem+json")

	// Publishing without categoryId fails with 422.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "No Cat Publish",
		"publishingUnit": "Biro Hukum",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Valid body</p>"}},
		"status":         "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publishing without publishingUnit fails with 422.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":      "No Unit Publish",
		"categoryId": cat.Id.String(),
		"blocks":     []map[string]any{{"id": "b1", "type": "text", "content": "<p>Valid body</p>"}},
		"status":     "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publishing with all 12 valid block types and metadata persists cleanly.
	allBlocks := []map[string]any{
		{
			"id":           "b-text",
			"type":         "text",
			"indexLabel":   "01",
			"heading":      "Pembukaan",
			"headingLevel": 2,
			"lead":         true,
			"dropCap":      true,
			"content":      "<p>Paragraf pertama.</p><p>Paragraf kedua.</p>",
		},
		{
			"id":          "b-quote",
			"type":        "quote",
			"quote":       "Kolaborasi adalah kunci.",
			"speaker":     "Nama Pejabat",
			"role":        "Kepala Dinas",
			"institution": "Pemprov Sulteng",
		},
		{
			"id":      "b-callout",
			"type":    "callout",
			"tone":    "notice",
			"eyebrow": "Catatan",
			"title":   "Informasi Penting",
			"body":    "Isi catatan resmi.",
			"items":   []string{"Poin 1"},
		},
		{
			"id":      "b-list",
			"type":    "list",
			"title":   "Langkah",
			"ordered": true,
			"items":   []map[string]any{{"label": "1", "text": "Siapkan berkas"}},
		},
		{
			"id":   "b-image",
			"type": "image",
			"image": map[string]any{
				"id":          "img-1",
				"src":         "/uploads/01960000-0000-7000-8000-000000000002-foto.jpg",
				"alt":         "Foto kegiatan",
				"orientation": "landscape",
			},
			"layout": "wide",
		},
		{
			"id":     "b-grid",
			"type":   "image-grid",
			"title":  "Galeri",
			"layout": "grid-2",
			"items": []map[string]any{
				{"id": "g1", "src": "https://example.go.id/g1.jpg", "alt": "G1", "orientation": "landscape"},
				{"id": "g2", "src": "/uploads/g2.jpg", "alt": "G2", "orientation": "square"},
			},
		},
		{
			"id":    "b-carousel",
			"type":  "image-carousel",
			"title": "Slide",
			"slides": []map[string]any{
				{"id": "s1", "src": "https://example.go.id/s1.jpg", "alt": "S1", "orientation": "portrait"},
			},
		},
		{
			"id":    "b-file",
			"type":  "file",
			"title": "Lampiran",
			"files": []map[string]any{
				{
					"id":               "f1",
					"code":             "DOC-01",
					"title":            "Panduan Teknis",
					"format":           "PDF",
					"sizeLabel":        "1.2 MB",
					"updatedAt":        "2026-12-30",
					"unit":             "Biro Hukum",
					"summary":          "Ringkasan.",
					"downloadFilename": "panduan.pdf",
					"downloadUrl":      "/uploads/panduan.pdf",
				},
			},
		},
		{
			"id":    "b-table",
			"type":  "table",
			"title": "Rekap Data",
			"columns": []map[string]any{
				{"key": "kab", "label": "Kabupaten"},
				{"key": "jml", "label": "Jumlah", "align": "right", "numeric": true},
			},
			"rows":      []map[string]any{{"kab": "Palu", "jml": "10"}},
			"footerRow": map[string]any{"kab": "Total", "jml": "10"},
		},
		{
			"id":          "b-video",
			"type":        "video",
			"title":       "Video Liputan",
			"caption":     "Dokumentasi",
			"sourceType":  "youtube",
			"url":         "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			"orientation": "landscape",
			"poster":      "https://example.go.id/poster.jpg",
			"posterAlt":   "Poster video",
			"chapters":    []map[string]any{{"timeLabel": "00:00", "title": "Mulai"}},
		},
		{
			"id":       "b-event",
			"type":     "event",
			"title":    "Agenda Terkait",
			"layout":   "compact",
			"eventIds": []string{"01960000-0000-7000-8000-000000000099"},
		},
		{
			"id":    "b-divider",
			"type":  "divider",
			"label": "Bagian Akhir",
		},
	}

	// Operator cannot create article with blocks.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "Blocked",
		"categoryId":     cat.Id.String(),
		"publishingUnit": "Biro Hukum",
		"blocks":         allBlocks,
	}, opCookie)
	assert.Equal(t, http.StatusForbidden, rec.Code)

	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":          "Artikel Lengkap 12 Blok",
		"excerpt":        "Ringkasan lengkap",
		"coverImageUrl":  "/uploads/01960000-0000-7000-8000-000000000010-cover.jpg",
		"coverImageAlt":  "Foto sampul berita utama",
		"publishingUnit": "Biro Administrasi Pimpinan",
		"featured":       true,
		"categoryId":     cat.Id.String(),
		"blocks":         allBlocks,
		"status":         "published",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code, rec.Body.String())

	var created openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &created))
	require.NotNil(t, created.PublishingUnit)
	assert.Equal(t, "Biro Administrasi Pimpinan", *created.PublishingUnit)
	require.NotNil(t, created.CoverImageAlt)
	assert.Equal(t, "Foto sampul berita utama", *created.CoverImageAlt)
	assert.True(t, created.Featured)
	assert.Len(t, created.Blocks, 12)

	// Verify round-trip via GET /articles/{id}, GET /articles, and GET /public/articles/{slug}.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles/"+created.Id.String(), nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var fetched struct {
		PublishingUnit *string          `json:"publishingUnit"`
		CoverImageAlt  *string          `json:"coverImageAlt"`
		Featured       bool             `json:"featured"`
		Blocks         []map[string]any `json:"blocks"`
	}
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &fetched))
	assert.True(t, fetched.Featured)
	assert.Equal(t, "Biro Administrasi Pimpinan", *fetched.PublishingUnit)
	assert.Equal(t, "Foto sampul berita utama", *fetched.CoverImageAlt)
	require.Len(t, fetched.Blocks, 12)
	assert.Equal(t, "text", fetched.Blocks[0]["type"])
	assert.Equal(t, "divider", fetched.Blocks[11]["type"])

	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?search=Lengkap+12+Blok", nil, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminList))
	require.Len(t, adminList.Items, 1)
	assert.Len(t, adminList.Items[0].Blocks, 12)
	assert.True(t, adminList.Items[0].Featured)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/"+created.Slug, nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var pub openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &pub))
	assert.Len(t, pub.Blocks, 12)

	// Clearing publishingUnit on a published article fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+created.Id.String(), map[string]any{
		"publishingUnit": nil,
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Clearing blocks on a published article fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+created.Id.String(), map[string]any{
		"blocks": []map[string]any{},
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Updating featured and coverImageAlt preserves existing blocks.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+created.Id.String(), map[string]any{
		"featured":      false,
		"coverImageAlt": "Alt diperbarui",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var patched openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &patched))
	assert.False(t, patched.Featured)
	require.NotNil(t, patched.CoverImageAlt)
	assert.Equal(t, "Alt diperbarui", *patched.CoverImageAlt)
	assert.Len(t, patched.Blocks, 12)
}
