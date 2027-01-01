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
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Body 1</p>"}},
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
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Body 2</p>"}},
		"publishingUnit": "Biro Humas",
		"categoryId":     catB.Id.String(),
		"status":         "published",
	})
	archivedArt := create(map[string]any{
		"title":          "Archived Published",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Body 3</p>"}},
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

func TestPublicArticlesFeaturedLeadOrdering(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-featured@gov.local", "administrator")

	rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Berita Utama",
		"slug":        "berita-utama",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catA openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catA))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Siaran Pers",
		"slug":        "siaran-pers",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var catB openapi.Category
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &catB))

	rec = doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Prioritas",
		"slug": "prioritas",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var tagA openapi.Tag
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &tagA))

	create := func(payload map[string]any) openapi.Article {
		t.Helper()
		r := doJSON(env.router, http.MethodPost, "/api/v1/articles", payload, adminCookie)
		require.Equal(t, http.StatusCreated, r.Code)
		var art openapi.Article
		require.NoError(t, json.Unmarshal(r.Body.Bytes(), &art))
		return art
	}

	newerRegular := create(map[string]any{
		"title":          "Sulteng Regular Newest",
		"publishingUnit": "Biro Humas",
		"coverImageUrl":  "https://example.com/regular.jpg",
		"coverImageAlt":  "Foto reguler",
		"featured":       false,
		"blocks": []map[string]any{
			{"id": "b1", "type": "text", "content": "<p>Isi berita reguler.</p>"},
		},
		"categoryId": catA.Id.String(),
		"tagIds":     []string{tagA.Id.String()},
		"status":     "published",
	})
	olderFeatured := create(map[string]any{
		"title":          "Sulteng Featured Older",
		"publishingUnit": "Diskominfo",
		"coverImageUrl":  "https://example.com/featured-old.jpg",
		"coverImageAlt":  "Foto unggulan lama",
		"featured":       true,
		"blocks": []map[string]any{
			{"id": "b1", "type": "text", "content": "<p>Isi unggulan lama.</p>"},
		},
		"categoryId": catA.Id.String(),
		"tagIds":     []string{tagA.Id.String()},
		"status":     "published",
	})
	newerFeatured := create(map[string]any{
		"title":          "Sulteng Featured Newer",
		"publishingUnit": "Setda Sulteng",
		"coverImageUrl":  "https://example.com/featured-new.jpg",
		"coverImageAlt":  "Foto unggulan baru",
		"featured":       true,
		"blocks": []map[string]any{
			{"id": "b1", "type": "text", "content": "<p>Isi unggulan baru.</p>"},
		},
		"categoryId": catB.Id.String(),
		"status":     "published",
	})

	draftFeatured := create(map[string]any{
		"title":    "Sulteng Draft Featured",
		"featured": true,
		"status":   "draft",
	})
	archivedFeatured := create(map[string]any{
		"title":          "Sulteng Archived Featured",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Archived featured</p>"}},
		"featured":       true,
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+archivedFeatured.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	base := time.Date(2026, 12, 21, 9, 0, 0, 0, time.UTC)
	tOlderFeatured := base
	tNewerFeatured := base.Add(1 * time.Hour)
	tNewerRegular := base.Add(3 * time.Hour)
	tDraftFeatured := base.Add(4 * time.Hour)
	tArchivedFeatured := base.Add(5 * time.Hour)
	env.setTimestamps(olderFeatured.Id.String(), tOlderFeatured, &tOlderFeatured)
	env.setTimestamps(newerFeatured.Id.String(), tNewerFeatured, &tNewerFeatured)
	env.setTimestamps(newerRegular.Id.String(), tNewerRegular, &tNewerRegular)
	env.setTimestamps(draftFeatured.Id.String(), tDraftFeatured, &tDraftFeatured)
	env.setTimestamps(archivedFeatured.Id.String(), tArchivedFeatured, &tArchivedFeatured)

	// Unfiltered: newest featured first, then older featured, then regular.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var all openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &all))
	require.Len(t, all.Items, 3)
	assert.Equal(t, newerFeatured.Id, all.Items[0].Id)
	assert.Equal(t, olderFeatured.Id, all.Items[1].Id)
	assert.Equal(t, newerRegular.Id, all.Items[2].Id)

	// Verify metadata, blocks, category, and tags are returned on public listing.
	require.NotNil(t, all.Items[1].PublishingUnit)
	assert.Equal(t, "Diskominfo", *all.Items[1].PublishingUnit)
	require.NotNil(t, all.Items[1].CoverImageAlt)
	assert.Equal(t, "Foto unggulan lama", *all.Items[1].CoverImageAlt)
	assert.True(t, all.Items[1].Featured)
	assert.Len(t, all.Items[1].Blocks, 1)
	require.NotNil(t, all.Items[1].Category)
	assert.Equal(t, "berita-utama", all.Items[1].Category.Slug)
	require.Len(t, all.Items[1].Tags, 1)
	assert.Equal(t, "prioritas", all.Items[1].Tags[0].Slug)

	// With categorySlug filter: featured article in that category leads over newer regular.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?categorySlug=berita-utama", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var byCat openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &byCat))
	require.Len(t, byCat.Items, 2)
	assert.Equal(t, olderFeatured.Id, byCat.Items[0].Id)
	assert.Equal(t, newerRegular.Id, byCat.Items[1].Id)

	// With tagSlug filter: featured article with that tag leads over newer regular.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?tagSlug=prioritas", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var byTag openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &byTag))
	require.Len(t, byTag.Items, 2)
	assert.Equal(t, olderFeatured.Id, byTag.Items[0].Id)
	assert.Equal(t, newerRegular.Id, byTag.Items[1].Id)

	// With search filter: featured ordering still applies.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles?search=Sulteng", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var bySearch openapi.ArticleListResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &bySearch))
	require.Len(t, bySearch.Items, 3)
	assert.Equal(t, newerFeatured.Id, bySearch.Items[0].Id)
	assert.Equal(t, olderFeatured.Id, bySearch.Items[1].Id)
	assert.Equal(t, newerRegular.Id, bySearch.Items[2].Id)
}

func TestPublicArticleDetailHydration(t *testing.T) {
	env := setupArticlesTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-detail@gov.local", "administrator")

	// Create two article categories and one event category.
	createCat := func(contentType, name, slug string) openapi.Category {
		t.Helper()
		rec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
			"contentType": contentType,
			"name":        name,
			"slug":        slug,
		}, adminCookie)
		require.Equal(t, http.StatusCreated, rec.Code)
		var cat openapi.Category
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &cat))
		return cat
	}
	catA := createCat("article", "Pembangunan", "pembangunan")
	catB := createCat("article", "Ekonomi", "ekonomi")
	eventCat := createCat("event", "Agenda", "agenda")

	// Create events: 1 published, 1 draft, 1 archived (published then archived), 1 cancelled.
	createEvent := func(payload map[string]any) openapi.Event {
		t.Helper()
		rec := doJSON(env.router, http.MethodPost, "/api/v1/events", payload, adminCookie)
		require.Equal(t, http.StatusCreated, rec.Code)
		var ev openapi.Event
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &ev))
		return ev
	}
	liveEvent := createEvent(map[string]any{
		"title":          "Forum Sulteng Live",
		"startsAt":       "2026-12-28T09:00:00Z",
		"attendanceMode": "in_person",
		"venueName":      "Aula Gubernur",
		"categoryId":     eventCat.Id.String(),
		"status":         "published",
	})
	draftEvent := createEvent(map[string]any{
		"title":          "Forum Sulteng Draft",
		"startsAt":       "2026-12-29T09:00:00Z",
		"attendanceMode": "online",
		"onlineUrl":      "https://example.com/draft-event",
		"status":         "draft",
	})
	archivedEvent := createEvent(map[string]any{
		"title":          "Forum Sulteng Archived",
		"startsAt":       "2026-12-30T09:00:00Z",
		"attendanceMode": "in_person",
		"venueName":      "Gedung Arsip",
		"categoryId":     eventCat.Id.String(),
		"status":         "published",
	})
	rec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+archivedEvent.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	cancelledEvent := createEvent(map[string]any{
		"title":          "Forum Sulteng Cancelled",
		"startsAt":       "2026-12-31T09:00:00Z",
		"attendanceMode": "in_person",
		"venueName":      "Gedung Batal",
		"categoryId":     eventCat.Id.String(),
		"status":         "published",
	})
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/events/"+cancelledEvent.Id.String(), map[string]any{
		"status":             "cancelled",
		"cancellationReason": "Weather advisory",
	}, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	createArt := func(payload map[string]any) openapi.Article {
		t.Helper()
		r := doJSON(env.router, http.MethodPost, "/api/v1/articles", payload, adminCookie)
		require.Equal(t, http.StatusCreated, r.Code)
		var art openapi.Article
		require.NoError(t, json.Unmarshal(r.Body.Bytes(), &art))
		return art
	}

	// Create 6 published articles across catA and catB, plus 1 draft and 1 archived.
	a1 := createArt(map[string]any{
		"title":          "Article 1 Oldest CatB",
		"slug":           "article-1-oldest",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>First article content</p>"}},
		"categoryId":     catB.Id.String(),
		"status":         "published",
	})
	a2 := createArt(map[string]any{
		"title":          "Article 2 CatA Same Older",
		"slug":           "article-2-same-older",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi 2</p>"}},
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	a3 := createArt(map[string]any{
		"title":          "Article 3 Current With Events",
		"slug":           "article-3-current",
		"publishingUnit": "Diskominfo",
		"blocks": []map[string]any{
			{"id": "b1", "type": "text", "content": "<p>Paragraf pembuka.</p>"},
			{
				"id":       "b2",
				"type":     "event",
				"title":    "Agenda Terkait",
				"eventIds": []string{liveEvent.Id.String(), draftEvent.Id.String(), archivedEvent.Id.String(), cancelledEvent.Id.String()},
			},
		},
		"categoryId": catA.Id.String(),
		"status":     "published",
	})
	a4 := createArt(map[string]any{
		"title":          "Article 4 CatB Newer",
		"slug":           "article-4-catb-newer",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi 4</p>"}},
		"categoryId":     catB.Id.String(),
		"status":         "published",
	})
	a5 := createArt(map[string]any{
		"title":          "Article 5 CatA Same Newer",
		"slug":           "article-5-same-newer",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi 5</p>"}},
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	a6 := createArt(map[string]any{
		"title":          "Article 6 Newest CatB",
		"slug":           "article-6-newest",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Isi 6</p>"}},
		"categoryId":     catB.Id.String(),
		"status":         "published",
	})
	draftArt := createArt(map[string]any{
		"title":      "Draft Same CatA",
		"slug":       "draft-same-cata",
		"categoryId": catA.Id.String(),
		"status":     "draft",
	})
	archivedArt := createArt(map[string]any{
		"title":          "Archived Same CatA",
		"slug":           "archived-same-cata",
		"publishingUnit": "Biro Humas",
		"blocks":         []map[string]any{{"id": "b1", "type": "text", "content": "<p>Archived</p>"}},
		"categoryId":     catA.Id.String(),
		"status":         "published",
	})
	rec = doJSON(env.router, http.MethodPost, "/api/v1/articles/"+archivedArt.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, rec.Code)

	base := time.Date(2026, 12, 22, 8, 0, 0, 0, time.UTC)
	times := []struct {
		id string
		at time.Time
	}{
		{a1.Id.String(), base},
		{a2.Id.String(), base.Add(1 * time.Hour)},
		{a3.Id.String(), base.Add(2 * time.Hour)},
		{a4.Id.String(), base.Add(3 * time.Hour)},
		{a5.Id.String(), base.Add(4 * time.Hour)},
		{a6.Id.String(), base.Add(5 * time.Hour)},
		{draftArt.Id.String(), base.Add(6 * time.Hour)},
		{archivedArt.Id.String(), base.Add(7 * time.Hour)},
	}
	for _, entry := range times {
		ts := entry.at
		env.setTimestamps(entry.id, ts, &ts)
	}

	// Fetch middle article a3 (catA, has event block with live + draft + archived events).
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/article-3-current", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var detail openapi.PublicArticleDetailResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &detail))

	// Embedded events: only live published event is returned.
	require.Len(t, detail.EmbeddedEvents, 1)
	assert.Equal(t, liveEvent.Id, detail.EmbeddedEvents[0].Id)
	assert.Equal(t, "Forum Sulteng Live", detail.EmbeddedEvents[0].Title)
	require.NotNil(t, detail.EmbeddedEvents[0].Category)
	assert.Equal(t, "agenda", detail.EmbeddedEvents[0].Category.Slug)

	// Related articles: up to 4, excluding self, draft, archived; same category (a5, a2) first, then newest others (a6, a4).
	require.Len(t, detail.RelatedArticles, 4)
	assert.Equal(t, a5.Id, detail.RelatedArticles[0].Id)
	assert.Equal(t, a2.Id, detail.RelatedArticles[1].Id)
	assert.Equal(t, a6.Id, detail.RelatedArticles[2].Id)
	assert.Equal(t, a4.Id, detail.RelatedArticles[3].Id)

	// Prev/next for middle article ordered by publishedAt: prev=a2, next=a4.
	require.NotNil(t, detail.PrevArticle)
	assert.Equal(t, a2.Id, detail.PrevArticle.Id)
	require.NotNil(t, detail.NextArticle)
	assert.Equal(t, a4.Id, detail.NextArticle.Id)

	// Oldest article: prevArticle explicitly null, nextArticle=a2.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/article-1-oldest", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var rawOldest map[string]any
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &rawOldest))
	prevVal, hasPrev := rawOldest["prevArticle"]
	assert.True(t, hasPrev)
	assert.Nil(t, prevVal)

	var oldest openapi.PublicArticleDetailResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &oldest))
	require.Len(t, oldest.Blocks, 1)
	assert.Nil(t, oldest.PrevArticle)
	require.NotNil(t, oldest.NextArticle)
	assert.Equal(t, a2.Id, oldest.NextArticle.Id)

	// Newest article: prevArticle=a5, nextArticle explicitly null.
	rec = doJSON(env.router, http.MethodGet, "/api/v1/public/articles/article-6-newest", nil, nil)
	require.Equal(t, http.StatusOK, rec.Code)
	var rawNewest map[string]any
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &rawNewest))
	nextVal, hasNext := rawNewest["nextArticle"]
	assert.True(t, hasNext)
	assert.Nil(t, nextVal)

	var newest openapi.PublicArticleDetailResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &newest))
	require.NotNil(t, newest.PrevArticle)
	assert.Equal(t, a5.Id, newest.PrevArticle.Id)
	assert.Nil(t, newest.NextArticle)
}
