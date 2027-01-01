package articles_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/app"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
)

type testEnv struct {
	router        http.Handler
	loginAsRole   func(email, role string) (*http.Cookie, string)
	setTimestamps func(id string, updatedAt time.Time, publishedAt *time.Time)
}

func setupArticlesTestServer(t *testing.T) testEnv {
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

	application := app.New(app.Options{
		DB:              tx,
		SessionManager:  sm,
		OpenAPISpecPath: "../../../../../api/openapi.yaml",
	})

	loginAsRole := func(email, role string) (*http.Cookie, string) {
		t.Helper()
		const password = "StrongPassword!123"
		hash, hashErr := application.PasswordHasher.Hash(password)
		require.NoError(t, hashErr)
		member, createErr := application.StaffRepo.UpsertWithRole(ctx, staff.UpsertInput{
			Email:        email,
			DisplayName:  "Test " + role,
			PasswordHash: &hash,
			IsActive:     true,
			RoleName:     role,
		})
		require.NoError(t, createErr)

		rec := doJSON(application.Router, http.MethodPost, "/api/v1/auth/login", map[string]any{
			"email":    email,
			"password": password,
		}, nil)
		require.Equal(t, http.StatusOK, rec.Code)
		cookies := rec.Result().Cookies()
		require.NotEmpty(t, cookies)
		return cookies[0], member.ID
	}

	setTimestamps := func(id string, updatedAt time.Time, publishedAt *time.Time) {
		t.Helper()
		var execErr error
		if publishedAt != nil {
			_, execErr = tx.Exec(ctx, "UPDATE articles SET updated_at = $2, published_at = $3 WHERE id = $1", id, updatedAt, *publishedAt)
		} else {
			_, execErr = tx.Exec(ctx, "UPDATE articles SET updated_at = $2 WHERE id = $1", id, updatedAt)
		}
		require.NoError(t, execErr)
	}

	return testEnv{
		router:        application.Router,
		loginAsRole:   loginAsRole,
		setTimestamps: setTimestamps,
	}
}

func doJSON(router http.Handler, method, path string, body any, cookie *http.Cookie) *httptest.ResponseRecorder {
	var buf bytes.Buffer
	if body != nil {
		_ = json.NewEncoder(&buf).Encode(body)
	}
	req := httptest.NewRequest(method, path, &buf)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if cookie != nil {
		req.AddCookie(cookie)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}
