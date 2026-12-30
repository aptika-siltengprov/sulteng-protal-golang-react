package events_test

import (
	"context"
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/articles"
)

func TestPublicEventsEndpoints(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-pub@events.test", "administrator")

	catRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Briefings",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, catRec.Code)
	var cat openapi.Category
	require.NoError(t, json.Unmarshal(catRec.Body.Bytes(), &cat))

	tagRec := doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Public Policy",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, tagRec.Code)
	var tag openapi.Tag
	require.NoError(t, json.Unmarshal(tagRec.Body.Bytes(), &tag))

	past := time.Now().UTC().Add(-72 * time.Hour).Format(time.RFC3339)
	soon := time.Now().UTC().Add(48 * time.Hour).Format(time.RFC3339)
	later := time.Now().UTC().Add(120 * time.Hour).Format(time.RFC3339)

	// Draft (must NOT appear publicly)
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Secret Draft",
		"slug":     "secret-draft",
		"startsAt": soon,
	}, adminCookie).Code)

	// Archived published (must NOT appear publicly)
	archCreate := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Archived Public",
		"slug":           "archived-public",
		"startsAt":       soon,
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/archived",
		"status":         "published",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, archCreate.Code)
	var archEv openapi.Event
	require.NoError(t, json.Unmarshal(archCreate.Body.Bytes(), &archEv))
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/events/"+archEv.Id.String()+"/archive", nil, adminCookie).Code)

	// Past published
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Past Briefing",
		"slug":           "past-briefing",
		"startsAt":       past,
		"attendanceMode": "in_person",
		"venueName":      "Auditorium",
		"categoryId":     cat.Id.String(),
		"tagIds":         []string{tag.Id.String()},
		"status":         "published",
	}, adminCookie).Code)

	// Upcoming soon published
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Upcoming Soon",
		"slug":           "upcoming-soon",
		"startsAt":       soon,
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/soon",
		"categoryId":     cat.Id.String(),
		"status":         "published",
	}, adminCookie).Code)

	// Upcoming later cancelled
	require.Equal(t, http.StatusCreated, doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":              "Upcoming Cancelled",
		"slug":               "upcoming-cancelled",
		"startsAt":           later,
		"attendanceMode":     "online",
		"onlineUrl":          "https://meet.example.go.id/later",
		"status":             "cancelled",
		"cancellationReason": "Rescheduled",
	}, adminCookie).Code)

	allRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events", nil, nil)
	require.Equal(t, http.StatusOK, allRec.Code)
	var allResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(allRec.Body.Bytes(), &allResp))
	assert.Equal(t, int64(3), allResp.TotalItems)
	assert.Equal(t, "upcoming-cancelled", allResp.Items[0].Slug)
	assert.Equal(t, "upcoming-soon", allResp.Items[1].Slug)
	assert.Equal(t, "past-briefing", allResp.Items[2].Slug)

	pagedRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?page=2&pageSize=2", nil, nil)
	require.Equal(t, http.StatusOK, pagedRec.Code)
	var pagedResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(pagedRec.Body.Bytes(), &pagedResp))
	assert.Equal(t, int32(2), pagedResp.Page)
	assert.Equal(t, int32(2), pagedResp.PageSize)
	assert.Equal(t, int32(2), pagedResp.TotalPages)
	assert.Equal(t, int64(3), pagedResp.TotalItems)
	require.Len(t, pagedResp.Items, 1)
	assert.Equal(t, "past-briefing", pagedResp.Items[0].Slug)

	upRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?timeframe=upcoming", nil, nil)
	require.Equal(t, http.StatusOK, upRec.Code)
	var upResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(upRec.Body.Bytes(), &upResp))
	assert.Equal(t, int64(2), upResp.TotalItems)
	assert.Equal(t, "upcoming-soon", upResp.Items[0].Slug)
	assert.Equal(t, "upcoming-cancelled", upResp.Items[1].Slug)

	pastRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?timeframe=past", nil, nil)
	require.Equal(t, http.StatusOK, pastRec.Code)
	var pastResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(pastRec.Body.Bytes(), &pastResp))
	assert.Equal(t, int64(1), pastResp.TotalItems)
	assert.Equal(t, "past-briefing", pastResp.Items[0].Slug)

	filterRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?categorySlug=briefings&tagSlug=public-policy", nil, nil)
	require.Equal(t, http.StatusOK, filterRec.Code)
	var filterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(filterRec.Body.Bytes(), &filterResp))
	assert.Equal(t, int64(1), filterResp.TotalItems)
	assert.Equal(t, "past-briefing", filterResp.Items[0].Slug)

	missingSlugFilterRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?categorySlug=does-not-exist", nil, nil)
	require.Equal(t, http.StatusOK, missingSlugFilterRec.Code)
	var missingSlugFilterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(missingSlugFilterRec.Body.Bytes(), &missingSlugFilterResp))
	assert.Equal(t, int64(0), missingSlugFilterResp.TotalItems)
	assert.Empty(t, missingSlugFilterResp.Items)

	searchRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events?attendanceMode=online&search=cancelled", nil, nil)
	require.Equal(t, http.StatusOK, searchRec.Code)
	var searchResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(searchRec.Body.Bytes(), &searchResp))
	assert.Equal(t, int64(1), searchResp.TotalItems)
	assert.Equal(t, "upcoming-cancelled", searchResp.Items[0].Slug)

	adminFilterRec := doJSON(env.router, http.MethodGet, "/api/v1/events?status=published&attendanceMode=online&categoryId="+cat.Id.String()+"&search=upcoming&page=1&pageSize=1", nil, adminCookie)
	require.Equal(t, http.StatusOK, adminFilterRec.Code)
	var adminFilterResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(adminFilterRec.Body.Bytes(), &adminFilterResp))
	assert.Equal(t, int64(1), adminFilterResp.TotalItems)
	require.Len(t, adminFilterResp.Items, 1)
	assert.Equal(t, "upcoming-soon", adminFilterResp.Items[0].Slug)

	detailRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events/upcoming-soon", nil, nil)
	require.Equal(t, http.StatusOK, detailRec.Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/secret-draft", nil, nil).Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/archived-public", nil, nil).Code)
	assert.Equal(t, http.StatusNotFound, doJSON(env.router, http.MethodGet, "/api/v1/public/events/does-not-exist", nil, nil).Code)
}

func TestPublicEventsRelatedArticleVisibility(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, adminID := env.loginAsRole("admin-rel@events.test", "administrator")
	ctx := context.Background()
	now := time.Now().UTC()

	pubArt, err := env.articlesRepo.Create(ctx, articles.Article{
		Title:       "Published Related Article",
		Slug:        "published-related-article",
		Status:      articles.StatusPublished,
		PublishedAt: &now,
		CreatedBy:   &adminID,
		UpdatedBy:   &adminID,
	}, nil)
	require.NoError(t, err)

	draftArt, err := env.articlesRepo.Create(ctx, articles.Article{
		Title:     "Draft Related Article",
		Slug:      "draft-related-article",
		Status:    articles.StatusDraft,
		CreatedBy: &adminID,
		UpdatedBy: &adminID,
	}, nil)
	require.NoError(t, err)

	archArt, err := env.articlesRepo.Create(ctx, articles.Article{
		Title:       "Archived Related Article",
		Slug:        "archived-related-article",
		Status:      articles.StatusPublished,
		PublishedAt: &now,
		CreatedBy:   &adminID,
		UpdatedBy:   &adminID,
	}, nil)
	require.NoError(t, err)
	_, err = env.articlesRepo.Archive(ctx, archArt.ID, adminID)
	require.NoError(t, err)

	startsAt := now.Add(48 * time.Hour).Format(time.RFC3339)
	createLinked := func(slug string, articleID string) openapi.Event {
		rec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
			"title":            "Event " + slug,
			"slug":             slug,
			"startsAt":         startsAt,
			"attendanceMode":   "online",
			"onlineUrl":        "https://meet.example.go.id/" + slug,
			"status":           "published",
			"relatedArticleId": articleID,
		}, adminCookie)
		require.Equal(t, http.StatusCreated, rec.Code)
		var ev openapi.Event
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &ev))
		return ev
	}

	evPub := createLinked("ev-pub-art", pubArt.ID)
	evDraft := createLinked("ev-draft-art", draftArt.ID)
	createLinked("ev-arch-art", archArt.ID)

	// Admin GET exposes relatedArticle and relatedArticleId even when linked article is draft
	adminGet := doJSON(env.router, http.MethodGet, "/api/v1/events/"+evDraft.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, adminGet.Code)
	var adminEv openapi.Event
	require.NoError(t, json.Unmarshal(adminGet.Body.Bytes(), &adminEv))
	require.NotNil(t, adminEv.RelatedArticleId)
	assert.Equal(t, draftArt.ID, adminEv.RelatedArticleId.String())
	require.NotNil(t, adminEv.RelatedArticle)
	assert.Equal(t, draftArt.Slug, adminEv.RelatedArticle.Slug)

	// Public detail: published article visible
	pubDetail := doJSON(env.router, http.MethodGet, "/api/v1/public/events/"+evPub.Slug, nil, nil)
	require.Equal(t, http.StatusOK, pubDetail.Code)
	var pubEv openapi.Event
	require.NoError(t, json.Unmarshal(pubDetail.Body.Bytes(), &pubEv))
	require.NotNil(t, pubEv.RelatedArticleId)
	assert.Equal(t, pubArt.ID, pubEv.RelatedArticleId.String())
	require.NotNil(t, pubEv.RelatedArticle)
	assert.Equal(t, pubArt.ID, pubEv.RelatedArticle.Id.String())
	assert.Equal(t, pubArt.Slug, pubEv.RelatedArticle.Slug)
	assert.Equal(t, pubArt.Title, pubEv.RelatedArticle.Title)

	// Public detail: draft article hidden as explicit null (both relatedArticle and relatedArticleId)
	draftDetail := doJSON(env.router, http.MethodGet, "/api/v1/public/events/ev-draft-art", nil, nil)
	require.Equal(t, http.StatusOK, draftDetail.Code)
	var rawDraft map[string]any
	require.NoError(t, json.Unmarshal(draftDetail.Body.Bytes(), &rawDraft))
	val, exists := rawDraft["relatedArticle"]
	assert.True(t, exists, "relatedArticle key must be present")
	assert.Nil(t, val)
	assert.Nil(t, rawDraft["relatedArticleId"])

	// Public list: only published non-archived article populated
	listRec := doJSON(env.router, http.MethodGet, "/api/v1/public/events", nil, nil)
	require.Equal(t, http.StatusOK, listRec.Code)
	var listResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(listRec.Body.Bytes(), &listResp))
	require.Len(t, listResp.Items, 3)
	bySlug := make(map[string]openapi.Event, len(listResp.Items))
	for _, item := range listResp.Items {
		bySlug[item.Slug] = item
	}
	require.NotNil(t, bySlug["ev-pub-art"].RelatedArticleId)
	assert.Equal(t, pubArt.ID, bySlug["ev-pub-art"].RelatedArticleId.String())
	require.NotNil(t, bySlug["ev-pub-art"].RelatedArticle)
	assert.Equal(t, pubArt.Slug, bySlug["ev-pub-art"].RelatedArticle.Slug)
	assert.Nil(t, bySlug["ev-draft-art"].RelatedArticleId)
	assert.Nil(t, bySlug["ev-draft-art"].RelatedArticle)
	assert.Nil(t, bySlug["ev-arch-art"].RelatedArticleId)
	assert.Nil(t, bySlug["ev-arch-art"].RelatedArticle)
}
