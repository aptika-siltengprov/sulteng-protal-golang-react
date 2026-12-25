package taxonomy_test

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

func TestTagAPI_CreateGetInlineEditorSlugNormalizationAndUniqueness(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tag-op-create@gov.local", staff.RoleOperator)
	editorCookie := seedAndLogin("tag-editor-create@gov.local", staff.RoleEditor)

	unauthRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Public Health",
	})
	assert.Equal(t, http.StatusUnauthorized, unauthRec.Code)
	assert.Contains(t, unauthRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	badSlugRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Symbols",
		"slug": "  !!! / ???  ",
	}, operatorCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badSlugRec.Code)
	assert.Contains(t, badSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	createRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name":        "Public Health",
		"description": "Health initiatives and notices",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var created openapi.Tag
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.Equal(t, "Public Health", created.Name)
	assert.Equal(t, "public-health", created.Slug)
	assert.Equal(t, openapi.TagStatusActive, created.Status)
	assert.Equal(t, int64(0), created.UsageCount)
	assert.Nil(t, created.ArchivedAt)
	require.NotNil(t, created.Description)
	assert.Equal(t, "Health initiatives and notices", *created.Description)

	nearDupRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "public-health",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, nearDupRec.Code)
	assert.Contains(t, nearDupRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	editorCreateRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Disaster Relief",
	}, editorCookie)
	require.Equal(t, http.StatusCreated, editorCreateRec.Code)
	var editorCreated openapi.Tag
	require.NoError(t, json.Unmarshal(editorCreateRec.Body.Bytes(), &editorCreated))
	assert.Equal(t, "Disaster Relief", editorCreated.Name)
	assert.Equal(t, "disaster-relief", editorCreated.Slug)

	usage.SetTagCount(created.Id.String(), 5)
	getRec := doJSON(router, http.MethodGet, "/api/v1/tags/"+created.Id.String(), nil, editorCookie)
	require.Equal(t, http.StatusOK, getRec.Code)
	var fetched openapi.Tag
	require.NoError(t, json.Unmarshal(getRec.Body.Bytes(), &fetched))
	assert.Equal(t, created.Id, fetched.Id)
	assert.Equal(t, int64(5), fetched.UsageCount)
}

func TestTagAPI_UpdateSlugStabilityConflictAndDeleteProtection(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tag-admin-update@gov.local", staff.RoleAdministrator)

	firstRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name":        "Public Health",
		"description": "Original description",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, firstRec.Code)
	var first openapi.Tag
	require.NoError(t, json.Unmarshal(firstRec.Body.Bytes(), &first))

	secondRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Education Policy",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, secondRec.Code)
	var second openapi.Tag
	require.NoError(t, json.Unmarshal(secondRec.Body.Bytes(), &second))

	renameRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"name": "Regional Public Health",
	}, adminCookie)
	require.Equal(t, http.StatusOK, renameRec.Code)
	var renamed openapi.Tag
	require.NoError(t, json.Unmarshal(renameRec.Body.Bytes(), &renamed))
	assert.Equal(t, "Regional Public Health", renamed.Name)
	assert.Equal(t, "public-health", renamed.Slug)
	require.NotNil(t, renamed.Description)
	assert.Equal(t, "Original description", *renamed.Description)

	badSlugRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"slug": "!!!",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badSlugRec.Code)
	assert.Contains(t, badSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	dupSlugRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"slug": "  Education_Policy  ",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupSlugRec.Code)
	assert.Contains(t, dupSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	changeSlugRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"slug":        "  Health_Updates!! ",
		"description": "",
	}, adminCookie)
	require.Equal(t, http.StatusOK, changeSlugRec.Code)
	var updated openapi.Tag
	require.NoError(t, json.Unmarshal(changeSlugRec.Body.Bytes(), &updated))
	assert.Equal(t, "health-updates", updated.Slug)
	assert.Nil(t, updated.Description)

	setDescRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"description": "Restored tag description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, setDescRec.Code)
	var withDesc openapi.Tag
	require.NoError(t, json.Unmarshal(setDescRec.Body.Bytes(), &withDesc))
	require.NotNil(t, withDesc.Description)
	assert.Equal(t, "Restored tag description", *withDesc.Description)

	omitDescRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"name": "Renamed With Description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, omitDescRec.Code)
	var omitted openapi.Tag
	require.NoError(t, json.Unmarshal(omitDescRec.Body.Bytes(), &omitted))
	require.NotNil(t, omitted.Description)
	assert.Equal(t, "Restored tag description", *omitted.Description)

	nullNameRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"name": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullNameRec.Code)
	assert.Contains(t, nullNameRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullSlugRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"slug": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullSlugRec.Code)
	assert.Contains(t, nullSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullDescRec := doJSON(router, http.MethodPatch, "/api/v1/tags/"+first.Id.String(), map[string]any{
		"description": nil,
	}, adminCookie)
	require.Equal(t, http.StatusOK, nullDescRec.Code)
	var cleared openapi.Tag
	require.NoError(t, json.Unmarshal(nullDescRec.Body.Bytes(), &cleared))
	assert.Nil(t, cleared.Description)
	assert.Equal(t, "Renamed With Description", cleared.Name)
	assert.Equal(t, "health-updates", cleared.Slug)

	usage.SetTagCount(first.Id.String(), 3)
	inUseDelRec := doJSON(router, http.MethodDelete, "/api/v1/tags/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, inUseDelRec.Code)
	assert.Contains(t, inUseDelRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	usage.SetTagCount(first.Id.String(), 0)
	delRec := doJSON(router, http.MethodDelete, "/api/v1/tags/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNoContent, delRec.Code)

	getAfterDelRec := doJSON(router, http.MethodGet, "/api/v1/tags/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNotFound, getAfterDelRec.Code)
}

func TestTagAPI_ArchiveRestoreFilteringRBACAndPublicEndpoints(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tag-op-list@gov.local", staff.RoleOperator)
	editorCookie := seedAndLogin("tag-editor-list@gov.local", staff.RoleEditor)

	activeRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Public Health",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, activeRec.Code)
	var activeTag openapi.Tag
	require.NoError(t, json.Unmarshal(activeRec.Body.Bytes(), &activeTag))

	archivedRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Legacy Directives",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, archivedRec.Code)
	var archivedTag openapi.Tag
	require.NoError(t, json.Unmarshal(archivedRec.Body.Bytes(), &archivedTag))

	usage.SetTagCount(activeTag.Id.String(), 2)
	usage.SetTagCount(archivedTag.Id.String(), 6)

	archiveResp := doJSON(router, http.MethodPost, "/api/v1/tags/"+archivedTag.Id.String()+"/archive", nil, operatorCookie)
	require.Equal(t, http.StatusOK, archiveResp.Code)
	var archived openapi.Tag
	require.NoError(t, json.Unmarshal(archiveResp.Body.Bytes(), &archived))
	assert.Equal(t, openapi.TagStatusArchived, archived.Status)
	assert.NotNil(t, archived.ArchivedAt)
	assert.Equal(t, int64(6), archived.UsageCount)

	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/tags", nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodGet, "/api/v1/tags/"+activeTag.Id.String(), nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPatch, "/api/v1/tags/"+activeTag.Id.String(), map[string]any{"name": "Blocked"}).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodDelete, "/api/v1/tags/"+activeTag.Id.String(), nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/tags/"+activeTag.Id.String()+"/archive", nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/tags/"+archivedTag.Id.String()+"/restore", nil).Code)

	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPatch, "/api/v1/tags/"+activeTag.Id.String(), map[string]any{"name": "Blocked"}, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodDelete, "/api/v1/tags/"+activeTag.Id.String(), nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/tags/"+activeTag.Id.String()+"/archive", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/tags/"+archivedTag.Id.String()+"/restore", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/tags?status=archived", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/tags?status=all", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/tags/"+archivedTag.Id.String(), nil, editorCookie).Code)

	editorListRec := doJSON(router, http.MethodGet, "/api/v1/tags", nil, editorCookie)
	require.Equal(t, http.StatusOK, editorListRec.Code)
	var editorList openapi.TagListResponse
	require.NoError(t, json.Unmarshal(editorListRec.Body.Bytes(), &editorList))
	require.Len(t, editorList.Items, 1)
	assert.Equal(t, activeTag.Id, editorList.Items[0].Id)
	assert.Equal(t, int64(2), editorList.Items[0].UsageCount)

	opAllRec := doJSON(router, http.MethodGet, "/api/v1/tags?status=all", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opAllRec.Code)
	var opAll openapi.TagListResponse
	require.NoError(t, json.Unmarshal(opAllRec.Body.Bytes(), &opAll))
	assert.Len(t, opAll.Items, 2)

	opArchivedSearchRec := doJSON(router, http.MethodGet, "/api/v1/tags?status=archived&search=legacy", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opArchivedSearchRec.Code)
	var opArchivedSearch openapi.TagListResponse
	require.NoError(t, json.Unmarshal(opArchivedSearchRec.Body.Bytes(), &opArchivedSearch))
	require.Len(t, opArchivedSearch.Items, 1)
	assert.Equal(t, archivedTag.Id, opArchivedSearch.Items[0].Id)

	pubListUnfilteredRec := doJSON(router, http.MethodGet, "/api/v1/public/tags", nil)
	require.Equal(t, http.StatusOK, pubListUnfilteredRec.Code)
	var pubListUnfiltered openapi.TagListResponse
	require.NoError(t, json.Unmarshal(pubListUnfilteredRec.Body.Bytes(), &pubListUnfiltered))
	require.Len(t, pubListUnfiltered.Items, 1)
	assert.Equal(t, activeTag.Id, pubListUnfiltered.Items[0].Id)

	pubListRec := doJSON(router, http.MethodGet, "/api/v1/public/tags?search=health", nil)
	require.Equal(t, http.StatusOK, pubListRec.Code)
	var pubList openapi.TagListResponse
	require.NoError(t, json.Unmarshal(pubListRec.Body.Bytes(), &pubList))
	require.Len(t, pubList.Items, 1)
	assert.Equal(t, activeTag.Id, pubList.Items[0].Id)

	pubArchivedSlugRec := doJSON(router, http.MethodGet, "/api/v1/public/tags/legacy-directives", nil)
	require.Equal(t, http.StatusOK, pubArchivedSlugRec.Code)
	var pubArchived openapi.Tag
	require.NoError(t, json.Unmarshal(pubArchivedSlugRec.Body.Bytes(), &pubArchived))
	assert.Equal(t, archivedTag.Id, pubArchived.Id)
	assert.Equal(t, openapi.TagStatusArchived, pubArchived.Status)

	pubMissingRec := doJSON(router, http.MethodGet, "/api/v1/public/tags/does-not-exist", nil)
	assert.Equal(t, http.StatusNotFound, pubMissingRec.Code)
	assert.Contains(t, pubMissingRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	restoreRec := doJSON(router, http.MethodPost, "/api/v1/tags/"+archivedTag.Id.String()+"/restore", nil, operatorCookie)
	require.Equal(t, http.StatusOK, restoreRec.Code)
	var restored openapi.Tag
	require.NoError(t, json.Unmarshal(restoreRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.TagStatusActive, restored.Status)
	assert.Nil(t, restored.ArchivedAt)

	pubListAfterRestoreRec := doJSON(router, http.MethodGet, "/api/v1/public/tags", nil)
	require.Equal(t, http.StatusOK, pubListAfterRestoreRec.Code)
	var pubAfterRestore openapi.TagListResponse
	require.NoError(t, json.Unmarshal(pubListAfterRestoreRec.Body.Bytes(), &pubAfterRestore))
	assert.Len(t, pubAfterRestore.Items, 2)
}

func TestTagAPI_InvalidUUIDReturnsProblemJSON(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tag-admin-uuid@gov.local", staff.RoleAdministrator)

	assertBadRequestProblem(t, doJSON(router, http.MethodGet, "/api/v1/tags/not-a-uuid", nil, adminCookie), "/api/v1/tags/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodPatch, "/api/v1/tags/not-a-uuid", map[string]any{"name": "X"}, adminCookie), "/api/v1/tags/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodDelete, "/api/v1/tags/not-a-uuid", nil, adminCookie), "/api/v1/tags/not-a-uuid")
}

func TestTagAPI_UnicodeWhitespaceNormalizedInSlug(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tag-op-unicode@gov.local", staff.RoleOperator)

	nbspRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Disaster\u00A0Relief",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, nbspRec.Code)
	var created openapi.Tag
	require.NoError(t, json.Unmarshal(nbspRec.Body.Bytes(), &created))
	assert.Equal(t, "disaster-relief", created.Slug)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/tags", map[string]any{
		"name": "Disaster Relief",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
}

func TestTagAPI_ConcurrentPatchPreservesOmittedFields(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	repo := taxonomy.NewRepository(pool)
	svc := taxonomy.NewService(repo, nil, nil)

	created, err := svc.CreateTag(ctx, taxonomy.CreateTagInput{
		Name:        "Initial Tag",
		Description: ptr("Initial tag description"),
	})
	require.NoError(t, err)
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM tags WHERE id = $1", created.ID)
	})

	start := make(chan struct{})
	var wg sync.WaitGroup
	errs := make(chan error, 2)

	wg.Add(2)
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.UpdateTag(ctx, taxonomy.UpdateTagInput{
			ID:   created.ID,
			Slug: ptr("updated-tag-slug-" + created.ID[:8]),
		})
		errs <- updateErr
	}()
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.UpdateTag(ctx, taxonomy.UpdateTagInput{
			ID:   created.ID,
			Name: ptr("Renamed Tag"),
		})
		errs <- updateErr
	}()
	close(start)
	wg.Wait()
	close(errs)
	for updateErr := range errs {
		require.NoError(t, updateErr)
	}

	got, err := svc.GetTagByID(ctx, created.ID)
	require.NoError(t, err)
	assert.Equal(t, "Renamed Tag", got.Name)
	assert.Equal(t, "updated-tag-slug-"+created.ID[:8], got.Slug)
	require.NotNil(t, got.Description)
	assert.Equal(t, "Initial tag description", *got.Description)
}
