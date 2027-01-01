package uploads

import (
	"context"
	"errors"
	"io"
	"mime/multipart"
	"net/http"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
)

type Handler struct {
	service       *Service
	sessionMgr    *scs.SessionManager
	authenticator *platformauth.SessionAuthenticator
	now           func() time.Time
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, authenticator *platformauth.SessionAuthenticator) *Handler {
	return &Handler{
		service:       service,
		sessionMgr:    sessionMgr,
		authenticator: authenticator,
		now:           time.Now,
	}
}

func (h *Handler) PostUpload(ctx context.Context, request openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	_, prob, err := httpserver.RequireAuth(ctx, httpserver.AuthOptions{
		SessionMgr:    h.sessionMgr,
		Authenticator: h.authenticator,
		Now:           h.now(),
		Authorize: func(identity platformauth.StaffIdentity) bool {
			return identity.HasRole(RoleAdministrator) || identity.HasRole(RoleEditor)
		},
		ForbiddenDetail: "Only administrators and editors can upload files.",
	})
	if err != nil {
		return nil, err
	}
	if prob != nil {
		if prob.Status == http.StatusUnauthorized {
			return openapi.PostUpload401ApplicationProblemPlusJSONResponse(*prob), nil
		}
		return openapi.PostUpload403ApplicationProblemPlusJSONResponse(*prob), nil
	}

	if request.Body == nil {
		p := httpserver.NewProblem(http.StatusBadRequest, "https://gov-portal.local/problems/bad-request", "Bad Request", "Missing multipart file upload body.", "/api/v1/uploads")
		return openapi.PostUpload400ApplicationProblemPlusJSONResponse(p), nil
	}

	part, err := nextFilePart(request.Body)
	if err != nil {
		if resp, ok := maxBytesProblemResponse(err); ok {
			return resp, nil
		}
		p := httpserver.NewProblem(http.StatusBadRequest, "https://gov-portal.local/problems/bad-request", "Bad Request", "Missing required 'file' field in multipart upload.", "/api/v1/uploads")
		return openapi.PostUpload400ApplicationProblemPlusJSONResponse(p), nil
	}
	defer func() { _ = part.Close() }()

	res, err := h.service.Save(ctx, part.FileName(), part)
	if err != nil {
		if resp, ok := maxBytesProblemResponse(err); ok {
			return resp, nil
		}
		var tooLargeErr PayloadTooLargeError
		if errors.As(err, &tooLargeErr) {
			p := httpserver.NewProblem(http.StatusRequestEntityTooLarge, "https://gov-portal.local/problems/payload-too-large", "Content Too Large", tooLargeErr.Detail, "/api/v1/uploads")
			return openapi.PostUpload413ApplicationProblemPlusJSONResponse(p), nil
		}
		var validationErr ValidationError
		if errors.As(err, &validationErr) {
			p := httpserver.NewProblem(http.StatusBadRequest, "https://gov-portal.local/problems/bad-request", "Bad Request", validationErr.Detail, "/api/v1/uploads")
			return openapi.PostUpload400ApplicationProblemPlusJSONResponse(p), nil
		}
		return nil, err
	}

	return openapi.PostUpload201JSONResponse{
		Url:      res.URL,
		Filename: res.Filename,
		MimeType: res.MIMEType,
		Size:     res.Size,
	}, nil
}

func maxBytesProblemResponse(err error) (openapi.PostUploadResponseObject, bool) {
	var maxBytesErr *http.MaxBytesError
	if !errors.As(err, &maxBytesErr) {
		return nil, false
	}
	p := httpserver.NewProblem(http.StatusRequestEntityTooLarge, "https://gov-portal.local/problems/payload-too-large", "Content Too Large", "Request body exceeds the maximum allowed size.", "/api/v1/uploads")
	return openapi.PostUpload413ApplicationProblemPlusJSONResponse(p), true
}

func nextFilePart(mr *multipart.Reader) (*multipart.Part, error) {
	for {
		part, err := mr.NextPart()
		if err != nil {
			if errors.Is(err, io.EOF) {
				return nil, errors.New("file part not found")
			}
			return nil, err
		}
		if part.FormName() == "file" {
			return part, nil
		}
		_ = part.Close()
	}
}
