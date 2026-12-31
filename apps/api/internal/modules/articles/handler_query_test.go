package articles_test

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
)

func TestArticlesListFilteringOrderingAndPagination(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-list@gov.local", "administrator")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catA openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catA))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Pengumuman",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catB openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catB))

	create := func(payload map[string]any) openapi.Article {
		t.Helper()
		r := doJSON(env.router, http.MethodPost, "/api/v1/articles", payload, adminCookie)
		require.Equal(t, http.StatusCreated, r.Code)
		var art openapi.Article
		require.NoError(t, json.Unmarshal(r.Body.Bytes(), &art))
		return art
	}

	firstPublished := create(map[string]any{
		"title":          "First Published",
		"body":           "Body 1",
		"publishingUnit": "Biro Humas",
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	draftArt := create(map[string]any{
		"title":      "Draft Only",
		"categoryId": catA.Id.String(),
		"status":     "draft",
	})
	secondPublished := create(map[string]any{
		"title":          "Second Published",
		"body":           "Body 2",
		"publishingUnit": "Biro Humas",
		"categoryId":     catB.Id.String(),
		"status":         "published",
	})
	archivedArt := create(map[string]any{
		"title":          "Archived Published",
		"body":           "Body 3",
		"publishingUnit": "Biro Humas",
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+archivedArt.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	// Set deterministic timestamps so ordering is asserted regardless of transaction-scoped NOW().
	baseTime := time.Date(2026, 12, 20, 10, 0, 0, 0, time.UTC)
	firstPubAt := baseTime
	secondPubAt := baseTime.Add(2 * time.Hour)
	env.setTimestamps(draftArt.Id.String(), baseTime.Add(10*time.Minute), nil)
	env.setTimestamps(secondPublished.Id.String(), baseTime.Add(2*time.Hour), &secondPubAt)
	env.setTimestamps(firstPublished.Id.String(), baseTime.Add(3*time.Hour), &firstPubAt)

	// Admin list defaults to active, ordered by updated_at DESC, and supports pagination.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?page=1&pageSize=2", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminPage1 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminPage1))
	assert.Equal(t, int64(3), adminPage1.TotalItems)
	assert.Equal(t, int32(2), adminPage1.TotalPages)
	require.Len(t, adminPage1.Items, 2)
	assert.Equal(t, firstPublished.Id, adminPage1.Items[0].Id)
	assert.Equal(t, secondPublished.Id, adminPage1.Items[1].Id)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?page=2&pageSize=2", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var adminPage2 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &adminPage2))
	require.Len(t, adminPage2.Items, 1)
	assert.Equal(t, draftArt.Id, adminPage2.Items[0].Id)

	// Admin status filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?status=draft", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var draftList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &draftList))
	require.Len(t, draftList.Items, 1)
	assert.Equal(t, draftArt.Id, draftList.Items[0].Id)

	// Admin categoryId filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?categoryId="+catB.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var catBList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catBList))
	require.Len(t, catBList.Items, 1)
	assert.Equal(t, secondPublished.Id, catBList.Items[0].Id)

	// Admin archived filter.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/articles?archived=true", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var archivedList openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &archivedList))
	require.Len(t, archivedList.Items, 1)
	assert.Equal(t, archivedArt.Id, archivedList.Items[0].Id)

	// Public list excludes draft & archived, orders by published_at DESC, and paginates.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?page=1&pageSize=1", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var pubPage1 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &pubPage1))
	assert.Equal(t, int64(2), pubPage1.TotalItems)
	assert.Equal(t, int32(2), pubPage1.TotalPages)
	require.Len(t, pubPage1.Items, 1)
	assert.Equal(t, secondPublished.Id, pubPage1.Items[0].Id)

	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?page=2&pageSize=1", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var pubPage2 openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &pubPage2))
	require.Len(t, pubPage2.Items, 1)
	assert.Equal(t, firstPublished.Id, pubPage2.Items[0].Id)
}
