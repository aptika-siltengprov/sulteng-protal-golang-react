package httpserver

import (
	"encoding/json"
	"net/http"

	"gov-portal/api/internal/gen/openapi"
)

const ProblemJSONContentType = "application/problem+json"

// ProblemDetails mirrors the RFC 9457 schema defined in api/openapi.yaml.
type ProblemDetails struct {
	Type     string `json:"type"`
	Title    string `json:"title"`
	Status   int    `json:"status"`
	Detail   string `json:"detail,omitempty"`
	Instance string `json:"instance,omitempty"`
}

// WriteProblem writes an RFC 9457 Problem Details JSON response.
func WriteProblem(w http.ResponseWriter, p ProblemDetails) {
	if p.Type == "" {
		p.Type = "about:blank"
	}
	if p.Title == "" {
		p.Title = http.StatusText(p.Status)
	}
	w.Header().Set("Content-Type", ProblemJSONContentType)
	w.WriteHeader(p.Status)
	_ = json.NewEncoder(w).Encode(p)
}

func NewProblem(status int32, problemType, title, detail, instance string) openapi.ProblemDetails {
	var inst *string
	if instance != "" {
		inst = &instance
	}
	return openapi.ProblemDetails{
		Type:     problemType,
		Title:    title,
		Status:   status,
		Detail:   &detail,
		Instance: inst,
	}
}

func UnauthorizedProblem() openapi.ProblemDetails {
	return UnauthorizedProblemWithDetail("Authentication required.", "")
}

func UnauthorizedProblemWithDetail(detail, instance string) openapi.ProblemDetails {
	return NewProblem(http.StatusUnauthorized, "https://gov-portal.local/problems/unauthorized", "Unauthorized", detail, instance)
}

func ForbiddenProblem(detail string) openapi.ProblemDetails {
	return NewProblem(http.StatusForbidden, "https://gov-portal.local/problems/forbidden", "Forbidden", detail, "")
}

func PasswordChangeRequiredProblem() openapi.ProblemDetails {
	return NewProblem(http.StatusForbidden, "https://gov-portal.local/problems/password-change-required", "Password Change Required", "Password change required before accessing this resource.", "")
}

func NotFoundProblem(detail, instance string) openapi.ProblemDetails {
	return NewProblem(http.StatusNotFound, "https://gov-portal.local/problems/not-found", "Not Found", detail, instance)
}

func ConflictProblem(detail, instance string) openapi.ProblemDetails {
	return NewProblem(http.StatusConflict, "https://gov-portal.local/problems/conflict", "Conflict", detail, instance)
}

func ValidationProblem(detail, instance string) openapi.ProblemDetails {
	return NewProblem(http.StatusUnprocessableEntity, "https://gov-portal.local/problems/validation-error", "Unprocessable Entity", detail, instance)
}

func ServiceUnavailableProblem(detail, instance string) openapi.ProblemDetails {
	return NewProblem(http.StatusServiceUnavailable, "https://gov-portal.local/problems/service-unavailable", "Service Unavailable", detail, instance)
}
