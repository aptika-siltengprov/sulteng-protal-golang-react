package events_test

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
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
