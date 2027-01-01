package taxonomy_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/app"
	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
	"gov-portal/api/internal/platform/httpserver"
)

type stubUsageChecker struct {
	mu        sync.RWMutex
	counts    map[string]int64
	tagCounts map[string]int64
}

func newStubUsageChecker() *stubUsageChecker {
	return &stubUsageChecker{
		counts:    make(map[string]int64),
		tagCounts: make(map[string]int64),
	}
}

func (u *stubUsageChecker) SetCount(categoryID string, count int64) {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.counts[categoryID] = count
}

func (u *stubUsageChecker) CountByCategoryID(_ context.Context, categoryID string) (int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	return u.counts[categoryID], nil
}

func (u *stubUsageChecker) CountByCategoryIDs(_ context.Context, categoryIDs []string) (map[string]int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	out := make(map[string]int64, len(categoryIDs))
	for _, id := range categoryIDs {
		out[id] = u.counts[id]
	}
	return out, nil
}

func (u *stubUsageChecker) SetTagCount(tagID string, count int64) {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.tagCounts[tagID] = count
}

func (u *stubUsageChecker) CountByTagID(_ context.Context, tagID string) (int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	return u.tagCounts[tagID], nil
}

func (u *stubUsageChecker) CountByTagIDs(_ context.Context, tagIDs []string) (map[string]int64, error) {
	u.mu.RLock()
	defer u.mu.RUnlock()
	out := make(map[string]int64, len(tagIDs))
	for _, id := range tagIDs {
		out[id] = u.tagCounts[id]
	}
	return out, nil
}

func setupTaxonomyTestServer(t *testing.T) (http.Handler, *stubUsageChecker, func(email, role string) *http.Cookie) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	t.Cleanup(func() { _ = tx.Rollback(ctx) })

	sm := scs.New()
	sm.Lifetime = 24 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	usage := newStubUsageChecker()
	application := app.New(app.Options{
		DB:                   tx,
		SessionManager:       sm,
		TaxonomyUsageChecker: usage,
	})

	seedAndLogin := func(email, role string) *http.Cookie {
		hash, err := application.PasswordHasher.Hash("StrongPass123!")
		require.NoError(t, err)
		_, err = application.StaffRepo.UpsertWithRole(ctx, staff.UpsertInput{
			Email:        email,
			DisplayName:  "Seed " + role,
			PasswordHash: &hash,
			IsActive:     true,
			RoleName:     role,
		})
		require.NoError(t, err)

		rec := doJSON(application.Router, http.MethodPost, "/api/v1/auth/login", map[string]any{
			"email":    email,
			"password": "StrongPass123!",
		})
		require.Equal(t, http.StatusOK, rec.Code)
		require.NotEmpty(t, rec.Result().Cookies())
		return rec.Result().Cookies()[0]
	}

	return application.Router, usage, seedAndLogin
}

func doJSON(router http.Handler, method, path string, body any, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	var reader *bytes.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		reader = bytes.NewReader(b)
	} else {
		reader = bytes.NewReader(nil)
	}
	req := httptest.NewRequest(method, path, reader)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func assertBadRequestProblem(t *testing.T, rec *httptest.ResponseRecorder, expectedPath string) {
	t.Helper()
	assert.Equal(t, http.StatusBadRequest, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
	var prob openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &prob))
	assert.Equal(t, int32(http.StatusBadRequest), prob.Status)
	assert.Equal(t, "Bad Request", prob.Title)
	assert.NotEmpty(t, prob.Type)
	require.NotNil(t, prob.Detail)
	assert.NotEmpty(t, *prob.Detail)
	require.NotNil(t, prob.Instance)
	assert.Equal(t, expectedPath, *prob.Instance)
}

func ptr(s string) *string {
	return &s
}
