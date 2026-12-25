package httpserver_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

type stubStrictServer struct {
	openapi.StrictServerInterface
}

func (stubStrictServer) GetHealth(context.Context, openapi.GetHealthRequestObject) (openapi.GetHealthResponseObject, error) {
	return openapi.GetHealth200JSONResponse{}, nil
}

func (stubStrictServer) PostAuthLogin(context.Context, openapi.PostAuthLoginRequestObject) (openapi.PostAuthLoginResponseObject, error) {
	return openapi.PostAuthLogin200JSONResponse{}, nil
}

func (stubStrictServer) PostAuthLogout(context.Context, openapi.PostAuthLogoutRequestObject) (openapi.PostAuthLogoutResponseObject, error) {
	return openapi.PostAuthLogout204Response{}, nil
}

func (stubStrictServer) PostAuthChangePassword(context.Context, openapi.PostAuthChangePasswordRequestObject) (openapi.PostAuthChangePasswordResponseObject, error) {
	return openapi.PostAuthChangePassword200JSONResponse{}, nil
}

func (stubStrictServer) GetAuthMe(context.Context, openapi.GetAuthMeRequestObject) (openapi.GetAuthMeResponseObject, error) {
	return openapi.GetAuthMe200JSONResponse{}, nil
}

func (stubStrictServer) ListStaffMembers(context.Context, openapi.ListStaffMembersRequestObject) (openapi.ListStaffMembersResponseObject, error) {
	return openapi.ListStaffMembers200JSONResponse{}, nil
}

func (stubStrictServer) CreateStaffMember(context.Context, openapi.CreateStaffMemberRequestObject) (openapi.CreateStaffMemberResponseObject, error) {
	return openapi.CreateStaffMember201JSONResponse{}, nil
}

func (stubStrictServer) GetStaffMember(context.Context, openapi.GetStaffMemberRequestObject) (openapi.GetStaffMemberResponseObject, error) {
	return openapi.GetStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) UpdateStaffMember(context.Context, openapi.UpdateStaffMemberRequestObject) (openapi.UpdateStaffMemberResponseObject, error) {
	return openapi.UpdateStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) DeleteStaffMember(context.Context, openapi.DeleteStaffMemberRequestObject) (openapi.DeleteStaffMemberResponseObject, error) {
	return openapi.DeleteStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) DisableStaffMember(context.Context, openapi.DisableStaffMemberRequestObject) (openapi.DisableStaffMemberResponseObject, error) {
	return openapi.DisableStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) EnableStaffMember(context.Context, openapi.EnableStaffMemberRequestObject) (openapi.EnableStaffMemberResponseObject, error) {
	return openapi.EnableStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) RestoreStaffMember(context.Context, openapi.RestoreStaffMemberRequestObject) (openapi.RestoreStaffMemberResponseObject, error) {
	return openapi.RestoreStaffMember200JSONResponse{}, nil
}

func (stubStrictServer) ResetStaffMemberPassword(context.Context, openapi.ResetStaffMemberPasswordRequestObject) (openapi.ResetStaffMemberPasswordResponseObject, error) {
	return openapi.ResetStaffMemberPassword200JSONResponse{}, nil
}

func newCSRFRouter() http.Handler {
	return httpserver.NewRouter(httpserver.Options{
		StrictServer: stubStrictServer{},
	})
}

func assertForbiddenProblem(t *testing.T, rec *httptest.ResponseRecorder, expectedPath string) {
	t.Helper()
	require.Equal(t, http.StatusForbidden, rec.Code)
	assert.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	var problem httpserver.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &problem))
	assert.Equal(t, "https://gov-portal.local/problems/forbidden", problem.Type)
	assert.Equal(t, "Forbidden", problem.Title)
	assert.Equal(t, http.StatusForbidden, problem.Status)
	assert.Equal(t, "Cross-origin request blocked.", problem.Detail)
	assert.Equal(t, expectedPath, problem.Instance)
}

func TestCSRF_BlocksCrossSitePost(t *testing.T) {
	router := newCSRFRouter()
	req := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/auth/logout", nil)
	req.Header.Set("Sec-Fetch-Site", "cross-site")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	assertForbiddenProblem(t, rec, "/api/v1/auth/logout")
}

func TestCSRF_BlocksMismatchedOriginPost(t *testing.T) {
	router := newCSRFRouter()
	req := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/auth/logout", nil)
	req.Header.Set("Origin", "https://evil.example")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	assertForbiddenProblem(t, rec, "/api/v1/auth/logout")
}

func TestCSRF_AllowsSameOriginPost(t *testing.T) {
	router := newCSRFRouter()
	req := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/auth/logout", nil)
	req.Header.Set("Sec-Fetch-Site", "same-origin")
	req.Header.Set("Origin", "http://gov.local")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	require.Equal(t, http.StatusNoContent, rec.Code)
}

func TestCSRF_AllowsPostWithoutOriginOrSecFetchSite(t *testing.T) {
	router := newCSRFRouter()
	req := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/auth/logout", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	require.Equal(t, http.StatusNoContent, rec.Code)
}

func TestCSRF_AllowsSafeMethodsFromCrossSite(t *testing.T) {
	router := newCSRFRouter()
	for _, method := range []string{http.MethodGet, http.MethodHead, http.MethodOptions} {
		t.Run(method, func(t *testing.T) {
			req := httptest.NewRequest(method, "http://gov.local/api/v1/health", nil)
			req.Header.Set("Sec-Fetch-Site", "cross-site")
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)

			assert.NotEqual(t, http.StatusForbidden, rec.Code)
		})
	}
}

func TestCSRF_BlocksCrossOriginMutatingMethods(t *testing.T) {
	router := newCSRFRouter()
	for _, method := range []string{http.MethodPut, http.MethodPatch, http.MethodDelete} {
		t.Run(method, func(t *testing.T) {
			req := httptest.NewRequest(method, "http://gov.local/api/v1/resource", nil)
			req.Header.Set("Sec-Fetch-Site", "cross-site")
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)

			assertForbiddenProblem(t, rec, "/api/v1/resource")
		})
	}
}
