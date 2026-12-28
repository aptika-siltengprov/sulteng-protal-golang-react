package staff_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/httpserver"
)

func TestStaffAPI_AuthRBACAndCSRF(t *testing.T) {
	router, _, seedAndLogin := setupStaffTestServer(t)
	_, operatorCookie := seedAndLogin("http-operator-rbac@gov.local", staff.RoleOperator)
	_, adminCookie := seedAndLogin("http-admin-rbac@gov.local", staff.RoleAdministrator)

	unauthRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil)
	assert.Equal(t, http.StatusUnauthorized, unauthRec.Code)
	assert.Contains(t, unauthRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	forbRec := doJSON(router, http.MethodGet, "/api/v1/staff-members", nil, operatorCookie)
	assert.Equal(t, http.StatusForbidden, forbRec.Code)
	assert.Contains(t, forbRec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)

	req := httptest.NewRequest(http.MethodPost, "http://gov.local/api/v1/staff-members", bytes.NewReader([]byte(`{"displayName":"X","email":"x@gov.local","roles":["editor"]}`)))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Sec-Fetch-Site", "cross-site")
	req.AddCookie(adminCookie)
	csrfRec := httptest.NewRecorder()
	router.ServeHTTP(csrfRec, req)
	assert.Equal(t, http.StatusForbidden, csrfRec.Code)
}

func TestStaffAPI_CreateListDetailPaginationAndValidation(t *testing.T) {
	router, tx, seedAndLogin := setupStaffTestServer(t)
	tag := fmt.Sprintf("api-%d", time.Now().UnixNano())
	admin, adminCookie := seedAndLogin(tag+"-admin@gov.local", staff.RoleAdministrator)

	badRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName": "No Roles",
		"email":       tag + "-bad@gov.local",
		"roles":       []string{},
	}, adminCookie)
	assert.Equal(t, http.StatusUnprocessableEntity, badRec.Code)

	baseTime := time.Now().UTC().Add(-20 * time.Minute)
	_, err := tx.Exec(context.Background(), "UPDATE staff_members SET created_at = $1 WHERE id = $2", baseTime, admin.ID)
	require.NoError(t, err)
	var lastCreated openapi.StaffMemberDetail
	for i := 1; i <= 11; i++ {
		rec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
			"displayName":       fmt.Sprintf("%s User %02d", tag, i),
			"email":             fmt.Sprintf("%s-u%02d@gov.local", tag, i),
			"roles":             []string{staff.RoleEditor},
			"temporaryPassword": "TempPass123",
		}, adminCookie)
		require.Equal(t, http.StatusCreated, rec.Code)
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &lastCreated))
		assert.Equal(t, openapi.StaffStatusActive, lastCreated.Status)
		assert.True(t, lastCreated.IsActive)
		assert.True(t, lastCreated.MustChangePassword)
		assert.Nil(t, lastCreated.LastLoginAt)
		_, err := tx.Exec(context.Background(), "UPDATE staff_members SET created_at = $1 WHERE id = $2", baseTime.Add(time.Duration(i)*time.Minute), lastCreated.Id.String())
		require.NoError(t, err)
	}

	listRec := doJSON(router, http.MethodGet, "/api/v1/staff-members?search="+tag, nil, adminCookie)
	require.Equal(t, http.StatusOK, listRec.Code)
	var listResp openapi.StaffMemberListResponse
	require.NoError(t, json.Unmarshal(listRec.Body.Bytes(), &listResp))
	assert.Equal(t, int32(1), listResp.Page)
	assert.Equal(t, int32(10), listResp.PageSize)
	assert.Equal(t, int64(12), listResp.TotalItems)
	assert.Equal(t, int32(2), listResp.TotalPages)
	assert.Len(t, listResp.Items, 10)
	assert.Equal(t, lastCreated.Id, listResp.Items[0].Id)

	detailRec := doJSON(router, http.MethodGet, "/api/v1/staff-members/"+admin.ID, nil, adminCookie)
	require.Equal(t, http.StatusOK, detailRec.Code)
	var adminDetail openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(detailRec.Body.Bytes(), &adminDetail))
	assert.NotNil(t, adminDetail.LastLoginAt)

	dupRec := doJSON(router, http.MethodPost, "/api/v1/staff-members", map[string]any{
		"displayName":       "Dup User",
		"email":             string(lastCreated.Email),
		"roles":             []string{staff.RoleOperator},
		"temporaryPassword": "TempPass123",
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, dupRec.Code)
}

func TestStaffAPI_SelfActionGuardsAndSessionInvalidation(t *testing.T) {
	router, _, seedAndLogin := setupStaffTestServer(t)
	tag := fmt.Sprintf("sess-%d", time.Now().UnixNano())
	admin, adminCookie := seedAndLogin(tag+"-admin@gov.local", staff.RoleAdministrator)
	target, targetCookie := seedAndLogin(tag+"-target@gov.local", staff.RoleEditor)

	selfDisable := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+admin.ID+"/disable", nil, adminCookie)
	assert.Equal(t, http.StatusConflict, selfDisable.Code)

	selfDelete := doJSON(router, http.MethodDelete, "/api/v1/staff-members/"+admin.ID, nil, adminCookie)
	assert.Equal(t, http.StatusConflict, selfDelete.Code)

	selfRole := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+admin.ID, map[string]any{
		"roles": []string{staff.RoleOperator},
	}, adminCookie)
	assert.Equal(t, http.StatusConflict, selfRole.Code)

	nameEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"displayName": "Renamed Editor",
	}, adminCookie)
	require.Equal(t, http.StatusOK, nameEdit.Code)
	meAfterName := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusOK, meAfterName.Code)

	emailEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"email": tag + "-changed@gov.local",
	}, adminCookie)
	require.Equal(t, http.StatusOK, emailEdit.Code)
	meAfterEmail := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterEmail.Code)

	loginRec := doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-changed@gov.local",
		"password": "StrongPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	targetCookie = loginRec.Result().Cookies()[0]

	roleEdit := doJSON(router, http.MethodPatch, "/api/v1/staff-members/"+target.ID, map[string]any{
		"roles": []string{staff.RoleOperator},
	}, adminCookie)
	require.Equal(t, http.StatusOK, roleEdit.Code)
	meAfterRole := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterRole.Code)

	loginRec = doJSON(router, http.MethodPost, "/api/v1/auth/login", map[string]any{
		"email":    tag + "-changed@gov.local",
		"password": "StrongPass123!",
	})
	require.Equal(t, http.StatusOK, loginRec.Code)
	targetCookie = loginRec.Result().Cookies()[0]

	disableRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/disable", nil, adminCookie)
	require.Equal(t, http.StatusOK, disableRec.Code)
	meAfterDisable := doJSON(router, http.MethodGet, "/api/v1/auth/me", nil, targetCookie)
	assert.Equal(t, http.StatusUnauthorized, meAfterDisable.Code)

	delRec := doJSON(router, http.MethodDelete, "/api/v1/staff-members/"+target.ID, nil, adminCookie)
	require.Equal(t, http.StatusOK, delRec.Code)

	deletedList := doJSON(router, http.MethodGet, "/api/v1/staff-members?search="+tag+"&status=deleted", nil, adminCookie)
	require.Equal(t, http.StatusOK, deletedList.Code)
	var delResp openapi.StaffMemberListResponse
	require.NoError(t, json.Unmarshal(deletedList.Body.Bytes(), &delResp))
	require.Equal(t, int64(1), delResp.TotalItems)
	assert.Equal(t, target.ID, delResp.Items[0].Id.String())

	restoreRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/restore", nil, adminCookie)
	require.Equal(t, http.StatusOK, restoreRec.Code)
	var restored openapi.StaffMemberDetail
	require.NoError(t, json.Unmarshal(restoreRec.Body.Bytes(), &restored))
	assert.Equal(t, openapi.StaffStatusDisabled, restored.Status)
	assert.True(t, restored.ResetRequiredBeforeEnable)
	assert.Equal(t, []openapi.StaffRole{openapi.Operator}, restored.Roles)

	enableRec := doJSON(router, http.MethodPost, "/api/v1/staff-members/"+target.ID+"/enable", nil, adminCookie)
	assert.Equal(t, http.StatusConflict, enableRec.Code)
}
