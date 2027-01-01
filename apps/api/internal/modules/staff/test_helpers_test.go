package staff_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/app"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
)

func setupStaffTestServer(t *testing.T) (http.Handler, pgx.Tx, func(email, role string) (staff.StaffMember, *http.Cookie)) {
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
		DB:             tx,
		SessionManager: sm,
	})

	seedAndLogin := func(email, role string) (staff.StaffMember, *http.Cookie) {
		hash, err := application.PasswordHasher.Hash("StrongPass123!")
		require.NoError(t, err)
		member, err := application.StaffRepo.UpsertWithRole(ctx, staff.UpsertInput{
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
		return member, rec.Result().Cookies()[0]
	}

	return application.Router, tx, seedAndLogin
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
