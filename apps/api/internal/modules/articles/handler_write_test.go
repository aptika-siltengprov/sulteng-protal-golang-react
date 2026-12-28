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
	edCookie, _ := env.loginAsRole("ed-life@gov.local", "editor")

	// Draft without body succeeds and auto-generates normalized slug.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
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

	// Publishing without body fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Invalid coverImageUrl scheme fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"coverImageUrl": "javascript:alert(1)",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publish with body sets publishedAt.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"body":          "Isi pengumuman lengkap.",
		"coverImageUrl": "https://example.com/cover.jpg",
		"status":        "published",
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
		"title":      "Artikel Digital",
		"excerpt":    "Ringkasan digital",
		"body":       "Isi artikel digital.",
		"categoryId": articleCat.Id.String(),
		"tagIds":     []string{sharedTag.Id.String()},
		"status":     "published",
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
	edCookie, _ := env.loginAsRole("ed-rich@gov.local", "editor")

	// Empty HTML body allowed for draft and normalized to null.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Draft Empty HTML",
		"body":  "<p></p><p>&nbsp;</p>",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var draft openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draft))
	assert.Nil(t, draft.Body)

	// Publishing with empty HTML fails with 422.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+draft.Id.String(), map[string]any{
		"body":   "<p><br></p><p>&nbsp;</p>",
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Publishing with markup that strips to empty text fails with 422.
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Script Only Publish",
		"body":   "<script>alert(1)</script><img src='https://example.com/x.png'/>",
		"status": "published",
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Pre-sanitization size cap > 256 KB returns 422.
	oversized := "<p>" + strings.Repeat("x", richtext.MaxBytes) + "</p>"
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title": "Oversized Body",
		"body":  oversized,
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Create sanitizes disallowed markup and enforces safe link attributes.
	dirty := `<h1>Bad H1</h1><h2>Good H2</h2><p style="color:red" onclick="evil()">Read <a href="https://example.go.id">more</a> or <a href="mailto:hi@example.go.id">email</a>.</p><script>alert(1)</script><iframe src="https://evil.example"></iframe>`
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles", map[string]any{
		"title":  "Sanitized Article",
		"body":   dirty,
		"status": "published",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var sanitized openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &sanitized))
	require.NotNil(t, sanitized.Body)
	assert.NotContains(t, *sanitized.Body, "<h1")
	assert.NotContains(t, *sanitized.Body, "<script")
	assert.NotContains(t, *sanitized.Body, "<iframe")
	assert.NotContains(t, *sanitized.Body, "onclick")
	assert.NotContains(t, *sanitized.Body, "style=")
	assert.Contains(t, *sanitized.Body, "<h2>Good H2</h2>")
	assert.Contains(t, *sanitized.Body, `<a href="https://example.go.id" rel="noopener noreferrer" target="_blank">more</a>`)
	assert.Contains(t, *sanitized.Body, `<a href="mailto:hi@example.go.id" rel="noopener noreferrer">email</a>`)

	// Update also sanitizes and rejects oversized payloads.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+sanitized.Id.String(), map[string]any{
		"body": oversized,
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/articles/"+sanitized.Id.String(), map[string]any{
		"body": `<p><a href="javascript:alert(1)">Unsafe</a> <strong>Updated</strong></p>`,
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var updated openapi.Article
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &updated))
	require.NotNil(t, updated.Body)
	assert.Equal(t, `<p>Unsafe <strong>Updated</strong></p>`, *updated.Body)
}
