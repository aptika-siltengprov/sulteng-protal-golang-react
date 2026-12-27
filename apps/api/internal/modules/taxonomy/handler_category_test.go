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

func TestTaxonomyAPI_CreateGetSlugNormalizationAndUniqueness(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-create@gov.local", staff.RoleOperator)

	unauthRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "News",
	})
	assert.Equal(t, http.StatusUnauthorized, unauthRec.Code)
	assert.Contains(t, unauthRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	badSlugRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Symbols",
		"slug":        "  !!! / ???  ",
	}, operatorCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badSlugRec.Code)
	assert.Contains(t, badSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	createRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public  Announcements!",
		"description": "Official agency announcements",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var created openapi.Category
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &created))
	assert.Equal(t, openapi.ContentTypeArticle, created.ContentType)
	assert.Equal(t, "Public  Announcements!", created.Name)
	assert.Equal(t, "public-announcements", created.Slug)
	assert.Equal(t, openapi.CategoryStatusActive, created.Status)
	assert.Equal(t, int64(0), created.UsageCount)
	assert.Nil(t, created.ArchivedAt)
	require.NotNil(t, created.Description)
	assert.Equal(t, "Official agency announcements", *created.Description)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Duplicate",
		"slug":        "  Public_Announcements  ",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
	assert.Contains(t, dupRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	eventSameSlugRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Public Announcements",
		"slug":        "public-announcements",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, eventSameSlugRec.Code)

	usage.SetCount(created.Id.String(), 4)
	getRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+created.Id.String(), nil, operatorCookie)
	require.Equal(t, http.StatusOK, getRec.Code)
	var fetched openapi.Category
	require.NoError(t, json.Unmarshal(getRec.Body.Bytes(), &fetched))
	assert.Equal(t, created.Id, fetched.Id)
	assert.Equal(t, int64(4), fetched.UsageCount)
}

func TestTaxonomyAPI_UpdateSlugStabilityImmutableContentTypeAndDeleteProtection(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tax-admin-update@gov.local", staff.RoleAdministrator)

	createRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Agency News",
		"description": "Original description",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, createRec.Code)
	var first openapi.Category
	require.NoError(t, json.Unmarshal(createRec.Body.Bytes(), &first))

	otherRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Press Releases",
	}, adminCookie)
	require.Equal(t, http.StatusCreated, otherRec.Code)
	var second openapi.Category
	require.NoError(t, json.Unmarshal(otherRec.Body.Bytes(), &second))

	renameRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": "Official Agency News",
	}, adminCookie)
	require.Equal(t, http.StatusOK, renameRec.Code)
	var renamed openapi.Category
	require.NoError(t, json.Unmarshal(renameRec.Body.Bytes(), &renamed))
	assert.Equal(t, "Official Agency News", renamed.Name)
	assert.Equal(t, "agency-news", renamed.Slug)
	require.NotNil(t, renamed.Description)
	assert.Equal(t, "Original description", *renamed.Description)

	immutableTypeRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"contentType": "event",
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, immutableTypeRec.Code)

	dupSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug": "press-releases",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupSlugRec.Code)

	changeSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug":        "  Agency_Updates!! ",
		"description": "",
	}, adminCookie)
	require.Equal(t, http.StatusOK, changeSlugRec.Code)
	var updated openapi.Category
	require.NoError(t, json.Unmarshal(changeSlugRec.Body.Bytes(), &updated))
	assert.Equal(t, "agency-updates", updated.Slug)
	assert.Nil(t, updated.Description)

	setDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"description": "Restored description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, setDescRec.Code)
	var withDesc openapi.Category
	require.NoError(t, json.Unmarshal(setDescRec.Body.Bytes(), &withDesc))
	require.NotNil(t, withDesc.Description)
	assert.Equal(t, "Restored description", *withDesc.Description)

	omitDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": "Renamed With Description",
	}, adminCookie)
	require.Equal(t, http.StatusOK, omitDescRec.Code)
	var omitted openapi.Category
	require.NoError(t, json.Unmarshal(omitDescRec.Body.Bytes(), &omitted))
	require.NotNil(t, omitted.Description)
	assert.Equal(t, "Restored description", *omitted.Description)

	nullNameRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"name": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullNameRec.Code)
	assert.Contains(t, nullNameRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullSlugRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"slug": nil,
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, nullSlugRec.Code)
	assert.Contains(t, nullSlugRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	nullDescRec := doJSON(router, http.MethodPatch, "/api/v1/categories/"+first.Id.String(), map[string]any{
		"description": nil,
	}, adminCookie)
	require.Equal(t, http.StatusOK, nullDescRec.Code)
	var cleared openapi.Category
	require.NoError(t, json.Unmarshal(nullDescRec.Body.Bytes(), &cleared))
	assert.Nil(t, cleared.Description)
	assert.Equal(t, "Renamed With Description", cleared.Name)
	assert.Equal(t, "agency-updates", cleared.Slug)

	usage.SetCount(first.Id.String(), 3)
	inUseDelRec := doJSON(router, http.MethodDelete, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusConflict, inUseDelRec.Code)
	assert.Contains(t, inUseDelRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	usage.SetCount(first.Id.String(), 0)
	delRec := doJSON(router, http.MethodDelete, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNoContent, delRec.Code)

	getAfterDelRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+first.Id.String(), nil, adminCookie)
	assert.Equal(t, http.StatusNotFound, getAfterDelRec.Code)
}

func TestTaxonomyAPI_ArchiveRestoreFilteringRBACAndPublicEndpoints(t *testing.T) {
	router, usage, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-list@gov.local", staff.RoleOperator)
	editorCookie := seedAndLogin("tax-editor-list@gov.local", staff.RoleEditor)

	activeArticleRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public Notices",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, activeArticleRec.Code)
	var activeArticle openapi.Category
	require.NoError(t, json.Unmarshal(activeArticleRec.Body.Bytes(), &activeArticle))

	archivedArticleRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Legacy Bulletins",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, archivedArticleRec.Code)
	var archivedArticle openapi.Category
	require.NoError(t, json.Unmarshal(archivedArticleRec.Body.Bytes(), &archivedArticle))

	eventRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "event",
		"name":        "Community Workshops",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, eventRec.Code)
	var activeEvent openapi.Category
	require.NoError(t, json.Unmarshal(eventRec.Body.Bytes(), &activeEvent))

	usage.SetCount(activeArticle.Id.String(), 2)
	usage.SetCount(archivedArticle.Id.String(), 7)

	archiveRec := doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/archive", nil, operatorCookie)
	require.Equal(t, http.StatusOK, archiveRec.Code)
	var archived openapi.Category
	require.NoError(t, json.Unmarshal(archiveRec.Body.Bytes(), &archived))
	assert.Equal(t, openapi.CategoryStatusArchived, archived.Status)
	assert.NotNil(t, archived.ArchivedAt)
	assert.Equal(t, int64(7), archived.UsageCount)

	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPatch, "/api/v1/categories/"+activeArticle.Id.String(), map[string]any{
		"name": "Blocked",
	}).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodDelete, "/api/v1/categories/"+activeEvent.Id.String(), nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/categories/"+activeArticle.Id.String()+"/archive", nil).Code)
	assert.Equal(t, http.StatusUnauthorized, doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil).Code)

	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Blocked",
	}, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPatch, "/api/v1/categories/"+activeArticle.Id.String(), map[string]any{
		"name": "Blocked",
	}, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodDelete, "/api/v1/categories/"+activeEvent.Id.String(), nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories/"+activeArticle.Id.String()+"/archive", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories?status=archived", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories?status=all", nil, editorCookie).Code)
	assert.Equal(t, http.StatusForbidden, doJSON(router, http.MethodGet, "/api/v1/categories/"+archivedArticle.Id.String(), nil, editorCookie).Code)

	editorGetActiveRec := doJSON(router, http.MethodGet, "/api/v1/categories/"+activeArticle.Id.String(), nil, editorCookie)
	require.Equal(t, http.StatusOK, editorGetActiveRec.Code)
	var editorActive openapi.Category
	require.NoError(t, json.Unmarshal(editorGetActiveRec.Body.Bytes(), &editorActive))
	assert.Equal(t, activeArticle.Id, editorActive.Id)
	assert.Equal(t, openapi.CategoryStatusActive, editorActive.Status)

	editorListRec := doJSON(router, http.MethodGet, "/api/v1/categories?contentType=article", nil, editorCookie)
	require.Equal(t, http.StatusOK, editorListRec.Code)
	var editorList openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(editorListRec.Body.Bytes(), &editorList))
	require.Len(t, editorList.Items, 1)
	assert.Equal(t, activeArticle.Id, editorList.Items[0].Id)
	assert.Equal(t, int64(2), editorList.Items[0].UsageCount)

	opAllRec := doJSON(router, http.MethodGet, "/api/v1/categories?status=all&contentType=article", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opAllRec.Code)
	var opAll openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(opAllRec.Body.Bytes(), &opAll))
	assert.Len(t, opAll.Items, 2)

	opArchivedSearchRec := doJSON(router, http.MethodGet, "/api/v1/categories?status=archived&search=legacy", nil, operatorCookie)
	require.Equal(t, http.StatusOK, opArchivedSearchRec.Code)
	var opArchivedSearch openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(opArchivedSearchRec.Body.Bytes(), &opArchivedSearch))
	require.Len(t, opArchivedSearch.Items, 1)
	assert.Equal(t, archivedArticle.Id, opArchivedSearch.Items[0].Id)

	pubListRec := doJSON(router, http.MethodGet, "/api/v1/public/categories?contentType=article", nil)
	require.Equal(t, http.StatusOK, pubListRec.Code)
	var pubList openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(pubListRec.Body.Bytes(), &pubList))
	require.Len(t, pubList.Items, 1)
	assert.Equal(t, activeArticle.Id, pubList.Items[0].Id)

	pubArchivedSlugRec := doJSON(router, http.MethodGet, "/api/v1/public/categories/article/legacy-bulletins", nil)
	require.Equal(t, http.StatusOK, pubArchivedSlugRec.Code)
	var pubArchived openapi.Category
	require.NoError(t, json.Unmarshal(pubArchivedSlugRec.Body.Bytes(), &pubArchived))
	assert.Equal(t, archivedArticle.Id, pubArchived.Id)
	assert.Equal(t, openapi.CategoryStatusArchived, pubArchived.Status)

	pubMissingRec := doJSON(router, http.MethodGet, "/api/v1/public/categories/event/legacy-bulletins", nil)
	assert.Equal(t, http.StatusNotFound, pubMissingRec.Code)
	assert.Contains(t, pubMissingRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	restoreRec := doJSON(router, http.MethodPost, "/api/v1/categories/"+archivedArticle.Id.String()+"/restore", nil, operatorCookie)
	require.Equal(t, http.StatusOK, restoreRec.Code)
	var restored openapi.Category
	require.NoError(t, json.Unmarshal(restoreRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.CategoryStatusActive, restored.Status)
	assert.Nil(t, restored.ArchivedAt)

	pubListAfterRestoreRec := doJSON(router, http.MethodGet, "/api/v1/public/categories?contentType=article", nil)
	require.Equal(t, http.StatusOK, pubListAfterRestoreRec.Code)
	var pubAfterRestore openapi.CategoryListResponse
	require.NoError(t, json.Unmarshal(pubListAfterRestoreRec.Body.Bytes(), &pubAfterRestore))
	assert.Len(t, pubAfterRestore.Items, 2)
}

func TestTaxonomyAPI_InvalidUUIDReturnsProblemJSON(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	adminCookie := seedAndLogin("tax-admin-uuid@gov.local", staff.RoleAdministrator)

	assertBadRequestProblem(t, doJSON(router, http.MethodGet, "/api/v1/categories/not-a-uuid", nil, adminCookie), "/api/v1/categories/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodPatch, "/api/v1/categories/not-a-uuid", map[string]any{"name": "X"}, adminCookie), "/api/v1/categories/not-a-uuid")
	assertBadRequestProblem(t, doJSON(router, http.MethodDelete, "/api/v1/categories/not-a-uuid", nil, adminCookie), "/api/v1/categories/not-a-uuid")
}

func TestTaxonomyAPI_UnicodeWhitespaceNormalizedInSlug(t *testing.T) {
	router, _, seedAndLogin := setupTaxonomyTestServer(t)
	operatorCookie := seedAndLogin("tax-op-unicode@gov.local", staff.RoleOperator)

	nbspRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public\u00A0Health",
	}, operatorCookie)
	require.Equal(t, http.StatusCreated, nbspRec.Code)
	var created openapi.Category
	require.NoError(t, json.Unmarshal(nbspRec.Body.Bytes(), &created))
	assert.Equal(t, "public-health", created.Slug)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/categories", map[string]any{
		"contentType": "article",
		"name":        "Public Health",
	}, operatorCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
}

func TestTaxonomyAPI_ConcurrentPatchPreservesOmittedFields(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	repo := taxonomy.NewRepository(pool)
	svc := taxonomy.NewService(repo, nil, nil)

	created, err := svc.Create(ctx, taxonomy.CreateInput{
		ContentType: taxonomy.ContentTypeArticle,
		Name:        "Initial Category",
		Description: ptr("Initial description"),
	})
	require.NoError(t, err)
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM categories WHERE id = $1", created.ID)
	})

	start := make(chan struct{})
	var wg sync.WaitGroup
	errs := make(chan error, 2)

	wg.Add(2)
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.Update(ctx, taxonomy.UpdateInput{
			ID:   created.ID,
			Slug: ptr("updated-slug-" + created.ID[:8]),
		})
		errs <- updateErr
	}()
	go func() {
		defer wg.Done()
		<-start
		_, updateErr := svc.Update(ctx, taxonomy.UpdateInput{
			ID:   created.ID,
			Name: ptr("Renamed Category"),
		})
		errs <- updateErr
	}()
	close(start)
	wg.Wait()
	close(errs)
	for updateErr := range errs {
		require.NoError(t, updateErr)
	}

	got, err := svc.GetByID(ctx, created.ID)
	require.NoError(t, err)
	assert.Equal(t, "Renamed Category", got.Name)
	assert.Equal(t, "updated-slug-"+created.ID[:8], got.Slug)
	require.NotNil(t, got.Description)
	assert.Equal(t, "Initial description", *got.Description)

	_, err = svc.Update(ctx, taxonomy.UpdateInput{
		ID:          created.ID,
		ContentType: ptr(taxonomy.ContentTypeEvent),
	})
	var valErr taxonomy.ValidationError
	assert.ErrorAs(t, err, &valErr)

	_, err = svc.Update(ctx, taxonomy.UpdateInput{
		ID:          "00000000-0000-0000-0000-000000000000",
		ContentType: ptr(taxonomy.ContentTypeEvent),
	})
	assert.ErrorIs(t, err, taxonomy.ErrNotFound)
}
