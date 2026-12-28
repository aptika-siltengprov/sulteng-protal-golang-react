package events_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/richtext"
)

func TestEventsAuthAndRBAC(t *testing.T) {
	env := setupEventsTestServer(t)
	operatorCookie, _ := env.loginAsRole("operator@events.test", "operator")
	editorCookie, editorID := env.loginAsRole("editor@events.test", "editor")
	adminCookie, _ := env.loginAsRole("admin@events.test", "administrator")

	const dummyID = "00000000-0000-0000-0000-000000000001"
	adminEndpoints := []struct {
		method string
		path   string
		body   any
	}{
		{http.MethodGet, "/api/v1/events", nil},
		{http.MethodPost, "/api/v1/events", map[string]any{"title": "Test", "startsAt": "2027-01-10T09:00:00Z"}},
		{http.MethodGet, "/api/v1/events/" + dummyID, nil},
		{http.MethodPatch, "/api/v1/events/" + dummyID, map[string]any{"title": "Updated"}},
		{http.MethodPost, "/api/v1/events/" + dummyID + "/archive", nil},
		{http.MethodPost, "/api/v1/events/" + dummyID + "/restore", nil},
	}

	for _, ep := range adminEndpoints {
		rec := doJSON(env.router, ep.method, ep.path, ep.body, nil)
		assert.Equal(t, http.StatusUnauthorized, rec.Code, "%s %s unauthenticated", ep.method, ep.path)
		assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

		opRec := doJSON(env.router, ep.method, ep.path, ep.body, operatorCookie)
		assert.Equal(t, http.StatusForbidden, opRec.Code, "%s %s operator", ep.method, ep.path)
		assert.Contains(t, opRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
	}

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Agency Townhall 2027",
		"startsAt": "2027-01-15T01:00:00Z",
	}, editorCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)

	var created openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.Equal(t, "Agency Townhall 2027", created.Title)
	assert.Equal(t, "agency-townhall-2027", created.Slug)
	assert.Equal(t, openapi.EventStatusDraft, created.Status)
	assert.Equal(t, openapi.InPerson, created.AttendanceMode)
	assert.Equal(t, "Asia/Makassar", created.Timezone)
	assert.False(t, created.IsAllDay)
	require.NotNil(t, created.CreatedBy)
	assert.Equal(t, editorID, created.CreatedBy.String())
	require.NotNil(t, created.UpdatedBy)
	assert.Equal(t, editorID, created.UpdatedBy.String())
	assert.Nil(t, created.PublishedAt)
	assert.Nil(t, created.CancelledAt)
	assert.Nil(t, created.ArchivedAt)

	getRec := doJSON(env.router, http.MethodGet, "/api/v1/events/"+created.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getRec.Code)

	listRec := doJSON(env.router, http.MethodGet, "/api/v1/events", nil, adminCookie)
	require.Equal(t, http.StatusOK, listRec.Code)
	var listResp openapi.EventListResponse
	require.NoError(t, json.Unmarshal(listRec.Body.Bytes(), &listResp))
	assert.Equal(t, int64(1), listResp.TotalItems)
	require.Len(t, listResp.Items, 1)
	assert.Equal(t, created.Id, listResp.Items[0].Id)
}

func TestEventsValidationAndSlugUniqueness(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-val@events.test", "administrator")

	badDatesRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Bad Dates",
		"startsAt": "2027-02-10T10:00:00Z",
		"endsAt":   "2027-02-10T09:00:00Z",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badDatesRec.Code)
	assert.Contains(t, badDatesRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	for _, field := range []string{"onlineUrl", "registrationUrl", "coverImageUrl"} {
		badURLRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
			"title":    "Bad URL " + field,
			"startsAt": "2027-02-10T10:00:00Z",
			field:      "javascript:alert(1)",
		}, adminCookie)
		assert.Equal(t, http.StatusUnprocessableEntity, badURLRec.Code, field)
	}

	pubInPersonRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "In Person No Venue",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "in_person",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubInPersonRec.Code)

	pubOnlineRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Online No URL",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "online",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubOnlineRec.Code)

	pubHybridOnlyVenueRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Hybrid Only Venue",
		"startsAt":       "2027-02-10T10:00:00Z",
		"attendanceMode": "hybrid",
		"venueName":      "Main Hall",
		"status":         "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, pubHybridOnlyVenueRec.Code)

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "First Event",
		"slug":     "  Custom_Slug!  ",
		"startsAt": "2027-02-10T10:00:00Z",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var first openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &first))
	assert.Equal(t, "custom-slug", first.Slug)

	archiveRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+first.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, archiveRec.Code)

	dupRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Second Event",
		"slug":     "custom-slug",
		"startsAt": "2027-02-11T10:00:00Z",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)

	activeCreateRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "Second Event",
		"slug":     "second-event",
		"startsAt": "2027-02-11T10:00:00Z",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, activeCreateRec.Code)
	var second openapi.Event
	require.NoError(t, json.Unmarshal(activeCreateRec.Body.Bytes(), &second))

	slugPatchRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+second.Id.String(), map[string]any{
		"slug": "updated-second-event",
	}, adminCookie)
	require.Equal(t, http.StatusOK, slugPatchRec.Code)
	var patched openapi.Event
	require.NoError(t, json.Unmarshal(slugPatchRec.Body.Bytes(), &patched))
	assert.Equal(t, "updated-second-event", patched.Slug)

	slugConflictPatchRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+second.Id.String(), map[string]any{
		"slug": "custom-slug",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, slugConflictPatchRec.Code)
}

func TestEventsLifecycleAndArchive(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-life@events.test", "administrator")

	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":          "Digital Briefing",
		"startsAt":       "2027-03-01T02:00:00Z",
		"attendanceMode": "online",
		"onlineUrl":      "https://meet.example.go.id/briefing",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var ev openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &ev))
	assert.Equal(t, openapi.EventStatusDraft, ev.Status)
	assert.Nil(t, ev.PublishedAt)

	pubRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	require.Equal(t, http.StatusOK, pubRec.Code)
	var published openapi.Event
	require.NoError(t, json.Unmarshal(pubRec.Body.Bytes(), &published))
	assert.Equal(t, openapi.EventStatusPublished, published.Status)
	require.NotNil(t, published.PublishedAt)
	origPublishedAt := *published.PublishedAt

	cancelRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status":             "cancelled",
		"cancellationReason": "Weather advisory",
	}, adminCookie)
	require.Equal(t, http.StatusOK, cancelRec.Code)
	var cancelled openapi.Event
	require.NoError(t, json.Unmarshal(cancelRec.Body.Bytes(), &cancelled))
	assert.Equal(t, openapi.EventStatusCancelled, cancelled.Status)
	require.NotNil(t, cancelled.PublishedAt)
	assert.True(t, origPublishedAt.Equal(*cancelled.PublishedAt))
	require.NotNil(t, cancelled.CancelledAt)
	require.NotNil(t, cancelled.CancellationReason)
	assert.Equal(t, "Weather advisory", *cancelled.CancellationReason)

	archRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+ev.Id.String()+"/archive", nil, adminCookie)
	require.Equal(t, http.StatusOK, archRec.Code)
	var archived openapi.Event
	require.NoError(t, json.Unmarshal(archRec.Body.Bytes(), &archived))
	assert.Equal(t, openapi.EventStatusCancelled, archived.Status)
	assert.NotNil(t, archived.ArchivedAt)

	archivedStatusRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, archivedStatusRec.Code)

	defaultListRec := doJSON(env.router, http.MethodGet, "/api/v1/events", nil, adminCookie)
	require.Equal(t, http.StatusOK, defaultListRec.Code)
	var defaultList openapi.EventListResponse
	require.NoError(t, json.Unmarshal(defaultListRec.Body.Bytes(), &defaultList))
	assert.Equal(t, int64(0), defaultList.TotalItems)

	archivedListRec := doJSON(env.router, http.MethodGet, "/api/v1/events?archived=true", nil, adminCookie)
	require.Equal(t, http.StatusOK, archivedListRec.Code)
	var archivedList openapi.EventListResponse
	require.NoError(t, json.Unmarshal(archivedListRec.Body.Bytes(), &archivedList))
	assert.Equal(t, int64(1), archivedList.TotalItems)

	restRec := doJSON(env.router, http.MethodPost, "/api/v1/events/"+ev.Id.String()+"/restore", nil, adminCookie)
	require.Equal(t, http.StatusOK, restRec.Code)
	var restored openapi.Event
	require.NoError(t, json.Unmarshal(restRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.EventStatusCancelled, restored.Status)
	assert.Nil(t, restored.ArchivedAt)

	repubRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "published",
	}, adminCookie)
	require.Equal(t, http.StatusOK, repubRec.Code)
	var repub openapi.Event
	require.NoError(t, json.Unmarshal(repubRec.Body.Bytes(), &repub))
	assert.Equal(t, openapi.EventStatusPublished, repub.Status)
	assert.Nil(t, repub.CancelledAt)
	assert.Nil(t, repub.CancellationReason)
	require.NotNil(t, repub.PublishedAt)
	assert.True(t, origPublishedAt.Equal(*repub.PublishedAt))

	draftRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"status": "draft",
	}, adminCookie)
	require.Equal(t, http.StatusOK, draftRec.Code)
	var backToDraft openapi.Event
	require.NoError(t, json.Unmarshal(draftRec.Body.Bytes(), &backToDraft))
	assert.Equal(t, openapi.EventStatusDraft, backToDraft.Status)
	assert.Nil(t, backToDraft.CancelledAt)
	assert.Nil(t, backToDraft.CancellationReason)
}

func TestEventsTaxonomyRulesAndUsageCounts(t *testing.T) {
	env := setupEventsTestServer(t)
	adminCookie, _ := env.loginAsRole("admin-tax@events.test", "administrator")

	// Seed article category, event category, and tags
	artCatRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "News",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, artCatRec.Code)
	var artCat openapi.Category
	require.NoError(t, json.Unmarshal(artCatRec.Body.Bytes(), &artCat))

	evCatRec := doJSON(env.router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Workshops",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, evCatRec.Code)
	var evCat openapi.Category
	require.NoError(t, json.Unmarshal(evCatRec.Body.Bytes(), &evCat))

	tagRec := doJSON(env.router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Digital",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, tagRec.Code)
	var tag openapi.Tag
	require.NoError(t, json.Unmarshal(tagRec.Body.Bytes(), &tag))

	// Reject article category on event
	badCatRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "Wrong Category",
		"startsAt":   "2027-04-01T02:00:00Z",
		"categoryId": artCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badCatRec.Code)

	// Create event with event category + tag
	createRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "Workshop Session",
		"startsAt":   "2027-04-01T02:00:00Z",
		"categoryId": evCat.Id.String(),
		"tagIds":     []string{tag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var ev openapi.Event
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &ev))

	// Taxonomy usage counts reflect real event attachments
	getCatRec := doJSON(env.router, http.MethodGet, "/api/v1/categories/"+evCat.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getCatRec.Code)
	var fetchedCat openapi.Category
	require.NoError(t, json.Unmarshal(getCatRec.Body.Bytes(), &fetchedCat))
	assert.Equal(t, int64(1), fetchedCat.UsageCount)

	getTagRec := doJSON(env.router, http.MethodGet, "/api/v1/tags/"+tag.Id.String(), nil, adminCookie)
	require.Equal(t, http.StatusOK, getTagRec.Code)
	var fetchedTag openapi.Tag
	require.NoError(t, json.Unmarshal(getTagRec.Body.Bytes(), &fetchedTag))
	assert.Equal(t, int64(1), fetchedTag.UsageCount)

	// Archive category & tag
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/categories/"+evCat.Id.String()+"/archive", nil, adminCookie).Code)
	require.Equal(t, http.StatusOK, doJSON(env.router, http.MethodPost, "/api/v1/tags/"+tag.Id.String()+"/archive", nil, adminCookie).Code)

	// Reject newly assigning archived category/tag on new event
	newArchivedCatRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":      "New With Archived Cat",
		"startsAt":   "2027-04-02T02:00:00Z",
		"categoryId": evCat.Id.String(),
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, newArchivedCatRec.Code)

	newArchivedTagRec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":    "New With Archived Tag",
		"startsAt": "2027-04-02T02:00:00Z",
		"tagIds":   []string{tag.Id.String()},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, newArchivedTagRec.Code)

	// Updating existing event preserving its archived attachments succeeds
	keepRec := doJSON(env.router, http.MethodPatch, "/api/v1/events/"+ev.Id.String(), map[string]any{
		"title":      "Workshop Session Updated",
		"categoryId": evCat.Id.String(),
		"tagIds":     []string{tag.Id.String()},
	}, adminCookie)
	require.Equal(t, http.StatusOK, keepRec.Code)
	var updated openapi.Event
	require.NoError(t, json.Unmarshal(keepRec.Body.Bytes(), &updated))
	assert.Equal(t, "Workshop Session Updated", updated.Title)
	require.NotNil(t, updated.Category)
	assert.Equal(t, openapi.CategoryStatusArchived, updated.Category.Status)
	require.Len(t, updated.Tags, 1)
	assert.Equal(t, openapi.CategoryStatusArchived, updated.Tags[0].Status)
}

func TestEventsRichTextSanitization(t *testing.T) {
	env := setupEventsTestServer(t)
	edCookie, _ := env.loginAsRole("ed-rich@events.test", "editor")

	// Empty HTML description normalizes to null on create.
	rec := doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":       "Empty Desc Event",
		"startsAt":    "2027-05-01T02:00:00Z",
		"description": "<p></p><p>&nbsp;</p>",
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var created openapi.Event
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &created))
	assert.Nil(t, created.Description)

	// Pre-sanitization size cap > 256 KB returns 422.
	oversized := "<p>" + strings.Repeat("y", richtext.MaxBytes) + "</p>"
	rec = doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":       "Oversized Event",
		"startsAt":    "2027-05-02T02:00:00Z",
		"description": oversized,
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	// Create sanitizes disallowed markup and enforces safe link attributes.
	dirty := `<h1>Event H1</h1><h3>Agenda</h3><p onclick="evil()">Visit <a href="https://example.go.id/event">site</a></p><script>alert(1)</script><img src="https://example.com/x.png"/>`
	rec = doJSON(env.router, http.MethodPost, "/api/v1/events", map[string]any{
		"title":       "Sanitized Event",
		"startsAt":    "2027-05-03T02:00:00Z",
		"description": dirty,
	}, edCookie)
	require.Equal(t, http.StatusCreated, rec.Code)
	var sanitized openapi.Event
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &sanitized))
	require.NotNil(t, sanitized.Description)
	assert.NotContains(t, *sanitized.Description, "<h1")
	assert.NotContains(t, *sanitized.Description, "<script")
	assert.NotContains(t, *sanitized.Description, "<img")
	assert.NotContains(t, *sanitized.Description, "onclick")
	assert.Contains(t, *sanitized.Description, "<h3>Agenda</h3>")
	assert.Contains(t, *sanitized.Description, `<a href="https://example.go.id/event" rel="noopener noreferrer" target="_blank">site</a>`)

	// Update normalizes empty HTML to null and rejects oversized payloads.
	rec = doJSON(env.router, http.MethodPatch, "/api/v1/events/"+sanitized.Id.String(), map[string]any{
		"description": oversized,
	}, edCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)

	rec = doJSON(env.router, http.MethodPatch, "/api/v1/events/"+sanitized.Id.String(), map[string]any{
		"description": "<p><br></p>",
	}, edCookie)
	require.Equal(t, http.StatusOK, rec.Code)
	var cleared openapi.Event
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &cleared))
	assert.Nil(t, cleared.Description)
}
