package health_test

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/health"
	"gov-portal/api/internal/platform/httpserver"
)

type stubPinger struct {
	err error
}

func (s stubPinger) Ping(_ context.Context) error {
	return s.err
}

type testStrictServer struct {
	*health.Handler
}

func (testStrictServer) ListCategories(context.Context, openapi.ListCategoriesRequestObject) (openapi.ListCategoriesResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) CreateCategory(context.Context, openapi.CreateCategoryRequestObject) (openapi.CreateCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) GetCategory(context.Context, openapi.GetCategoryRequestObject) (openapi.GetCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) UpdateCategory(context.Context, openapi.UpdateCategoryRequestObject) (openapi.UpdateCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) DeleteCategory(context.Context, openapi.DeleteCategoryRequestObject) (openapi.DeleteCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) ArchiveCategory(context.Context, openapi.ArchiveCategoryRequestObject) (openapi.ArchiveCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) RestoreCategory(context.Context, openapi.RestoreCategoryRequestObject) (openapi.RestoreCategoryResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) ListPublicCategories(context.Context, openapi.ListPublicCategoriesRequestObject) (openapi.ListPublicCategoriesResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) GetPublicCategoryBySlug(context.Context, openapi.GetPublicCategoryBySlugRequestObject) (openapi.GetPublicCategoryBySlugResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) PostAuthLogin(context.Context, openapi.PostAuthLoginRequestObject) (openapi.PostAuthLoginResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) GetAuthMe(context.Context, openapi.GetAuthMeRequestObject) (openapi.GetAuthMeResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) PostAuthLogout(context.Context, openapi.PostAuthLogoutRequestObject) (openapi.PostAuthLogoutResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) PostAuthChangePassword(context.Context, openapi.PostAuthChangePasswordRequestObject) (openapi.PostAuthChangePasswordResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) ListStaffMembers(context.Context, openapi.ListStaffMembersRequestObject) (openapi.ListStaffMembersResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) CreateStaffMember(context.Context, openapi.CreateStaffMemberRequestObject) (openapi.CreateStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) GetStaffMember(context.Context, openapi.GetStaffMemberRequestObject) (openapi.GetStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) UpdateStaffMember(context.Context, openapi.UpdateStaffMemberRequestObject) (openapi.UpdateStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) DeleteStaffMember(context.Context, openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) DisableStaffMember(context.Context, openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) EnableStaffMember(context.Context, openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) RestoreStaffMember(context.Context, openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func (testStrictServer) ResetStaffMemberPassword(context.Context, openapi.ResetStaffMemberPasswordRequestObject) (openapi.ResetStaffMemberPasswordResponseObject, error) {
	return nil, errors.New("not implemented in health test")
}

func TestGetHealth_OK(t *testing.T) {
	h := health.NewHandler(stubPinger{}, "0.1.0")
	router := httpserver.NewRouter(httpserver.Options{
		StrictServer: &testStrictServer{Handler: h},
	})

	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	require.Equal(t, http.StatusOK, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), "application/json")
	assert.Equal(t, "nosniff", rec.Header().Get("X-Content-Type-Options"))

	var body openapi.HealthResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, openapi.Ok, body.Status)
	assert.Equal(t, openapi.Up, body.Database)
	require.NotNil(t, body.Version)
	assert.Equal(t, "0.1.0", *body.Version)
}

func TestGetHealth_DatabaseDown(t *testing.T) {
	h := health.NewHandler(stubPinger{err: errors.New("connection refused")}, "0.1.0")
	router := httpserver.NewRouter(httpserver.Options{
		StrictServer: &testStrictServer{Handler: h},
	})

	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	require.Equal(t, http.StatusServiceUnavailable, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	var body openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &body))
	assert.Equal(t, int32(503), body.Status)
	assert.Equal(t, "Service Unavailable", body.Title)
}
