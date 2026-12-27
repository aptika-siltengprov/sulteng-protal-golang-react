package httpserver_test

import (
	"errors"
	"net/http"
	"strconv"
	"testing"

	"github.com/google/uuid"
	openapi_types "github.com/oapi-codegen/runtime/types"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/platform/httpserver"
)

func TestProblemHelpers(t *testing.T) {
	unauth := httpserver.UnauthorizedProblemWithDetail("Session expired.", "/api/v1/auth/me")
	assert.Equal(t, int32(http.StatusUnauthorized), unauth.Status)
	assert.Equal(t, "https://gov-portal.local/problems/unauthorized", unauth.Type)
	require.NotNil(t, unauth.Detail)
	assert.Equal(t, "Session expired.", *unauth.Detail)
	require.NotNil(t, unauth.Instance)
	assert.Equal(t, "/api/v1/auth/me", *unauth.Instance)

	unavail := httpserver.ServiceUnavailableProblem("Database ping failed", "/api/v1/health")
	assert.Equal(t, int32(http.StatusServiceUnavailable), unavail.Status)
	assert.Equal(t, "https://gov-portal.local/problems/service-unavailable", unavail.Type)
	require.NotNil(t, unavail.Detail)
	assert.Equal(t, "Database ping failed", *unavail.Detail)
	require.NotNil(t, unavail.Instance)
	assert.Equal(t, "/api/v1/health", *unavail.Instance)
}

func TestConvertHelpers(t *testing.T) {
	id1 := uuid.New()
	id2 := uuid.New()

	assert.Equal(t, []string{id1.String(), id2.String()}, httpserver.UUIDsToStrings([]openapi_types.UUID{id1, id2}))

	parsed, err := httpserver.ParseUUID(id1.String(), "article uuid")
	require.NoError(t, err)
	assert.Equal(t, id1, parsed)

	_, err = httpserver.ParseUUID("not-a-uuid", "article uuid")
	require.ErrorContains(t, err, "parse article uuid")

	optNil, err := httpserver.ParseOptionalUUID(nil, "createdBy uuid")
	require.NoError(t, err)
	assert.Nil(t, optNil)

	raw := id2.String()
	optID, err := httpserver.ParseOptionalUUID(&raw, "createdBy uuid")
	require.NoError(t, err)
	require.NotNil(t, optID)
	assert.Equal(t, id2, *optID)

	bad := "invalid"
	_, err = httpserver.ParseOptionalUUID(&bad, "createdBy uuid")
	require.ErrorContains(t, err, "parse createdBy uuid")

	mapped, err := httpserver.MapSlice([]int{1, 2, 3}, func(n int) (string, error) {
		return strconv.Itoa(n), nil
	})
	require.NoError(t, err)
	assert.Equal(t, []string{"1", "2", "3"}, mapped)

	sentinel := errors.New("boom")
	_, err = httpserver.MapSlice([]int{1, 2}, func(n int) (string, error) {
		if n == 2 {
			return "", sentinel
		}
		return strconv.Itoa(n), nil
	})
	assert.ErrorIs(t, err, sentinel)
}
