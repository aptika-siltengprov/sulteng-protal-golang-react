package httpserver_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/platform/httpserver"
)

func TestNewRouter_RejectsOversizedJSONBodyWith413(t *testing.T) {
	router := httpserver.NewRouter(httpserver.Options{
		StrictServer: stubStrictServer{},
	})

	oversized := `{"email":"` + strings.Repeat("a", int(httpserver.DefaultMaxBodyBytes)) + `","password":"secret"}`
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", bytes.NewBufferString(oversized))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	require.Equal(t, http.StatusRequestEntityTooLarge, rec.Code)
	assert.Equal(t, "application/problem+json", rec.Header().Get("Content-Type"))

	var problem httpserver.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &problem))
	assert.Equal(t, "https://gov-portal.local/problems/payload-too-large", problem.Type)
	assert.Equal(t, "Content Too Large", problem.Title)
	assert.Equal(t, http.StatusRequestEntityTooLarge, problem.Status)
	assert.Equal(t, "/api/v1/auth/login", problem.Instance)
}
