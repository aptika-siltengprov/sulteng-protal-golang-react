package uploads

import (
	"context"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/platform/httpserver"
)

type Handler struct {
	service    *Service
	sessionMgr *scs.SessionManager
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager) *Handler {
	return &Handler{
		service:    service,
		sessionMgr: sessionMgr,
	}
}

func (h *Handler) PostUpload(ctx context.Context, request openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	_, prob, err := httpserver.RequireAuth(ctx, httpserver.AuthOptions[StaffIdentity]{
		SessionMgr: h.sessionMgr,
		Now:        time.Now(),
		Lookup: func(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
			return h.service.AuthenticateActor(ctx, staffID, sessionVersion, time.Now())
		},
		IsUnauthorized: func(err error) bool {
			return errors.Is(err, ErrUnauthorized)
		},
		IsPasswordChange: func(err error) bool {
			return errors.Is(err, ErrPasswordChangeRequired)
		},
		IsForbidden: func(err error) bool {
			return errors.Is(err, ErrForbidden)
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
		var maxBytesErr *http.MaxBytesError
		if errors.As(err, &maxBytesErr) {
			p := httpserver.NewProblem(http.StatusRequestEntityTooLarge, "https://gov-portal.local/problems/payload-too-large", "Content Too Large", "Request body exceeds the maximum allowed size.", "/api/v1/uploads")
			return openapi.PostUpload413ApplicationProblemPlusJSONResponse(p), nil
		}
		p := httpserver.NewProblem(http.StatusBadRequest, "https://gov-portal.local/problems/bad-request", "Bad Request", "Missing required 'file' field in multipart upload.", "/api/v1/uploads")
		return openapi.PostUpload400ApplicationProblemPlusJSONResponse(p), nil
	}
	defer func() { _ = part.Close() }()

	res, err := h.service.Save(ctx, part.FileName(), part)
	if err != nil {
		var maxBytesErr *http.MaxBytesError
		if errors.As(err, &maxBytesErr) {
			p := httpserver.NewProblem(http.StatusRequestEntityTooLarge, "https://gov-portal.local/problems/payload-too-large", "Content Too Large", "Request body exceeds the maximum allowed size.", "/api/v1/uploads")
			return openapi.PostUpload413ApplicationProblemPlusJSONResponse(p), nil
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

// StaticHandler serves uploaded files read-only from baseDir with safe headers
// and strict path traversal protection.
func StaticHandler(baseDir string) http.Handler {
	absBase, _ := filepath.Abs(baseDir)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/method-not-allowed",
				Title:    "Method Not Allowed",
				Status:   http.StatusMethodNotAllowed,
				Detail:   "Only GET and HEAD methods are allowed for uploaded assets.",
				Instance: r.URL.Path,
			})
			return
		}

		rawKey := strings.TrimPrefix(r.URL.Path, "/")
		if !isSafePublicKey(rawKey) {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/not-found",
				Title:    "Not Found",
				Status:   http.StatusNotFound,
				Detail:   "The requested file was not found.",
				Instance: r.URL.Path,
			})
			return
		}

		clean := filepath.Clean(rawKey)
		full := filepath.Join(absBase, clean)
		if !strings.HasPrefix(full, absBase+string(os.PathSeparator)) {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/not-found",
				Title:    "Not Found",
				Status:   http.StatusNotFound,
				Detail:   "The requested file was not found.",
				Instance: r.URL.Path,
			})
			return
		}

		f, err := os.Open(full)
		if err != nil {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/not-found",
				Title:    "Not Found",
				Status:   http.StatusNotFound,
				Detail:   "The requested file was not found.",
				Instance: r.URL.Path,
			})
			return
		}
		defer func() { _ = f.Close() }()

		info, err := f.Stat()
		if err != nil || !info.Mode().IsRegular() {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/not-found",
				Title:    "Not Found",
				Status:   http.StatusNotFound,
				Detail:   "The requested file was not found.",
				Instance: r.URL.Path,
			})
			return
		}

		mimeType, isImage, ok := ContentInfoForExt(filepath.Ext(info.Name()))
		if !ok {
			httpserver.WriteProblem(w, httpserver.ProblemDetails{
				Type:     "https://gov-portal.local/problems/not-found",
				Title:    "Not Found",
				Status:   http.StatusNotFound,
				Detail:   "The requested file was not found.",
				Instance: r.URL.Path,
			})
			return
		}

		w.Header().Set("Content-Type", mimeType)
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; sandbox")
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		if isImage {
			w.Header().Set("Content-Disposition", fmt.Sprintf(`inline; filename=%q`, info.Name()))
		} else {
			w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename=%q`, info.Name()))
		}

		http.ServeContent(w, r, info.Name(), info.ModTime(), f)
	})
}

func isSafePublicKey(raw string) bool {
	if raw == "" || strings.ContainsRune(raw, 0) || strings.ContainsRune(raw, '\\') {
		return false
	}
	for _, seg := range strings.Split(raw, "/") {
		if seg == "" || seg == "." || seg == ".." || strings.HasPrefix(seg, ".") {
			return false
		}
	}
	return true
}
