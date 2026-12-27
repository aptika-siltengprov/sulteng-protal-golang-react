package auth_test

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

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/auth"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
)

type stubStaffReader struct {
	byEmail map[string]auth.StaffRecord
	byID    map[string]auth.StaffRecord
}

func (s *stubStaffReader) GetByEmail(_ context.Context, email string) (auth.StaffRecord, error) {
	rec, ok := s.byEmail[email]
	if !ok {
		return auth.StaffRecord{}, auth.ErrNotFound
	}
	return rec, nil
}

func (s *stubStaffReader) GetByID(_ context.Context, id string) (auth.StaffRecord, error) {
	rec, ok := s.byID[id]
	if !ok {
		return auth.StaffRecord{}, auth.ErrNotFound
	}
	return rec, nil
}

type testStrictServer struct {
	openapi.StrictServerInterface
	handler *auth.Handler
}

func (s *testStrictServer) PostAuthLogin(ctx context.Context, r openapi.PostAuthLoginRequestObject) (openapi.PostAuthLoginResponseObject, error) {
	return s.handler.PostAuthLogin(ctx, r)
}

func (s *testStrictServer) GetAuthMe(ctx context.Context, r openapi.GetAuthMeRequestObject) (openapi.GetAuthMeResponseObject, error) {
	return s.handler.GetAuthMe(ctx, r)
}

func (s *testStrictServer) PostAuthLogout(ctx context.Context, r openapi.PostAuthLogoutRequestObject) (openapi.PostAuthLogoutResponseObject, error) {
	return s.handler.PostAuthLogout(ctx, r)
}

func (s *testStrictServer) PostAuthChangePassword(ctx context.Context, r openapi.PostAuthChangePasswordRequestObject) (openapi.PostAuthChangePasswordResponseObject, error) {
	return s.handler.PostAuthChangePassword(ctx, r)
}

func (testStrictServer) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

func (testStrictServer) ListStaffMembers(context.Context, openapi.ListStaffMembersRequestObject) (openapi.ListStaffMembersResponseObject, error) {
	return openapi.ListStaffMembers200JSONResponse{}, nil
}

func (testStrictServer) CreateStaffMember(context.Context, openapi.CreateStaffMemberRequestObject) (openapi.CreateStaffMemberResponseObject, error) {
	return openapi.CreateStaffMember201JSONResponse{}, nil
}

func (testStrictServer) GetStaffMember(context.Context, openapi.GetStaffMemberRequestObject) (openapi.GetStaffMemberResponseObject, error) {
	return openapi.GetStaffMember200JSONResponse{}, nil
}

func (testStrictServer) UpdateStaffMember(context.Context, openapi.UpdateStaffMemberRequestObject) (openapi.UpdateStaffMemberResponseObject, error) {
	return openapi.UpdateStaffMember200JSONResponse{}, nil
}

func (testStrictServer) DeleteStaffMember(context.Context, openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	return openapi.DeleteStaffMember200JSONResponse{}, nil
}

func (testStrictServer) DisableStaffMember(context.Context, openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	return openapi.DisableStaffMember200JSONResponse{}, nil
}

func (testStrictServer) EnableStaffMember(context.Context, openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	return openapi.EnableStaffMember200JSONResponse{}, nil
}

func (testStrictServer) RestoreStaffMember(context.Context, openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	return openapi.RestoreStaffMember200JSONResponse{}, nil
}

func (testStrictServer) ResetStaffMemberPassword(context.Context, openapi.ResetStaffMemberPasswordRequestObject) (openapi.ResetStaffMemberPasswordResponseObject, error) {
	return openapi.ResetStaffMemberPassword200JSONResponse{}, nil
}

type concurrentBumpChanger struct {
	store             *stubStaffReader
	called            bool
	expectedVersion   int
	simulateAdminBump bool
}

func (c *concurrentBumpChanger) ChangePassword(_ context.Context, id string, expectedSessionVersion int, _ string) (auth.StaffRecord, error) {
	c.called = true
	c.expectedVersion = expectedSessionVersion
	rec, ok := c.store.byID[id]
	if !ok {
		return auth.StaffRecord{}, auth.ErrNotFound
	}
	if c.simulateAdminBump {
		rec.SessionVersion++
		c.store.byID[id] = rec
	}
	if rec.SessionVersion != expectedSessionVersion {
		return auth.StaffRecord{}, auth.ErrNotFound
	}
	rec.SessionVersion++
	rec.MustChangePassword = false
	rec.TempPasswordExpiresAt = nil
	c.store.byID[id] = rec
	return rec, nil
}

type failingLoginRecorder struct {
	err error
}

func (f failingLoginRecorder) UpdateLastLogin(context.Context, string, time.Time) error {
	return f.err
}

func newTestRouterWithClock(t *testing.T, now func() time.Time, records ...auth.StaffRecord) (http.Handler, *scs.SessionManager, *stubStaffReader) {
	t.Helper()
	byEmail := make(map[string]auth.StaffRecord, len(records))
	byID := make(map[string]auth.StaffRecord, len(records))
	for _, r := range records {
		byEmail[r.Email] = r
		byID[r.ID] = r
	}
	store := &stubStaffReader{byEmail: byEmail, byID: byID}

	sm := scs.New()
	sm.Lifetime = 720 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Persist = false
	sm.Cookie.Path = "/"

	verifier := platformauth.NewArgon2idHasher()
	svc := auth.NewService(store, verifier, auth.WithServiceClock(now))
	handler := auth.NewHandler(svc, sm, auth.WithSessionLifetime(24*time.Hour), auth.WithClock(now))

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		StrictServer:   &testStrictServer{handler: handler},
	})
	return router, sm, store
}

func newTestRouterWithStore(t *testing.T, records ...auth.StaffRecord) (http.Handler, *scs.SessionManager, *stubStaffReader) {
	t.Helper()
	return newTestRouterWithClock(t, time.Now, records...)
}

func newTestRouter(t *testing.T, records ...auth.StaffRecord) (http.Handler, *scs.SessionManager) {
	t.Helper()
	router, sm, _ := newTestRouterWithStore(t, records...)
	return router, sm
}

func sendWithCookies(router http.Handler, method, target string, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, target, nil)
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func getMe(router http.Handler, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	return sendWithCookies(router, http.MethodGet, "/api/v1/auth/me", cookies...)
}

func postLogout(router http.Handler, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	return sendWithCookies(router, http.MethodPost, "/api/v1/auth/logout", cookies...)
}

func postLogin(router http.Handler, body map[string]any, cookies ...*http.Cookie) *httptest.ResponseRecorder {
	payload, _ := json.Marshal(body)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func newActiveOperatorRecord(t *testing.T, password string) auth.StaffRecord {
	t.Helper()
	hasher := platformauth.NewArgon2idHasher()
	hash, err := hasher.Hash(password)
	require.NoError(t, err)
	return auth.StaffRecord{
		ID:           "11111111-1111-1111-1111-111111111111",
		Email:        "operator@gov.local",
		DisplayName:  "Ada Lovelace",
		PasswordHash: &hash,
		IsActive:     true,
		Roles:        []string{"operator"},
	}
}
