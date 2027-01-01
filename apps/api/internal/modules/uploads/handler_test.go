package uploads_test

import (
	"archive/zip"
	"bytes"
	"context"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/textproto"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/alexedwards/scs/v2"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/gen/openapi"
	"gov-portal/api/internal/modules/uploads"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/httpserver"
	"gov-portal/api/internal/platform/session"
	"gov-portal/api/internal/platform/storage"
)

var samplePNG = []byte{
	0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
	0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
	0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
	0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
	0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
	0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
	0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
	0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
	0x42, 0x60, 0x82,
}

type fakeStaffAuth struct {
	users map[string]platformauth.StaffIdentity
}

func (f fakeStaffAuth) GetByID(_ context.Context, id string) (platformauth.StaffIdentity, error) {
	u, ok := f.users[id]
	if !ok {
		return platformauth.StaffIdentity{}, platformauth.ErrNotFound
	}
	return u, nil
}

type stubServer struct {
	openapi.StrictServerInterface
	*uploads.Handler
}

func (s *stubServer) PostUpload(ctx context.Context, req openapi.PostUploadRequestObject) (openapi.PostUploadResponseObject, error) {
	return s.Handler.PostUpload(ctx, req)
}

type uploadTestEnv struct {
	router     http.Handler
	sessionMgr *scs.SessionManager
	storageDir string
	cookieFor  func(t *testing.T, staffID string, sessionVersion int) *http.Cookie
}

func setupUploadTestEnv(t *testing.T) uploadTestEnv {
	t.Helper()
	dir := t.TempDir()
	store, err := storage.NewLocal(dir, "/uploads")
	require.NoError(t, err)

	sm := scs.New()
	sm.Lifetime = 24 * time.Hour
	sm.Cookie.Name = "gov_session"
	sm.Cookie.HttpOnly = true
	sm.Cookie.SameSite = http.SameSiteLaxMode
	sm.Cookie.Path = "/"

	staffAuth := fakeStaffAuth{
		users: map[string]platformauth.StaffIdentity{
			"admin-1": {
				ID:             "admin-1",
				IsActive:       true,
				SessionVersion: 1,
				Roles:          []string{uploads.RoleAdministrator},
			},
			"editor-1": {
				ID:             "editor-1",
				IsActive:       true,
				SessionVersion: 1,
				Roles:          []string{uploads.RoleEditor},
			},
			"operator-1": {
				ID:             "operator-1",
				IsActive:       true,
				SessionVersion: 1,
				Roles:          []string{"operator"},
			},
			"pwchange-1": {
				ID:                 "pwchange-1",
				IsActive:           true,
				MustChangePassword: true,
				SessionVersion:     1,
				Roles:              []string{uploads.RoleEditor},
			},
		},
	}

	svc := uploads.NewService(store)
	h := uploads.NewHandler(svc, sm, platformauth.NewSessionAuthenticator(staffAuth))

	staticHandler, err := uploads.StaticHandler(dir)
	require.NoError(t, err)

	router := httpserver.NewRouter(httpserver.Options{
		SessionManager: sm,
		UploadsHandler: staticHandler,
		StrictServer:   &stubServer{Handler: h},
	})

	cookieFor := func(t *testing.T, staffID string, sessionVersion int) *http.Cookie {
		t.Helper()
		loginHandler := sm.LoadAndSave(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			sm.Put(r.Context(), session.StaffMemberIDKey, staffID)
			sm.Put(r.Context(), session.VersionKey, sessionVersion)
			w.WriteHeader(http.StatusOK)
		}))
		req := httptest.NewRequest(http.MethodPost, "/test-login", nil)
		rec := httptest.NewRecorder()
		loginHandler.ServeHTTP(rec, req)
		require.Equal(t, http.StatusOK, rec.Code)
		cookies := rec.Result().Cookies()
		require.NotEmpty(t, cookies)
		return cookies[0]
	}

	_ = platformauth.ErrUnauthorized

	return uploadTestEnv{
		router:     router,
		sessionMgr: sm,
		storageDir: dir,
		cookieFor:  cookieFor,
	}
}

func doMultipartUpload(router http.Handler, fieldName, filename, contentType string, data []byte, cookie *http.Cookie) *httptest.ResponseRecorder {
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)

	h := make(textproto.MIMEHeader)
	h.Set("Content-Disposition", `form-data; name="`+fieldName+`"; filename="`+filename+`"`)
	if contentType != "" {
		h.Set("Content-Type", contentType)
	}
	part, _ := mw.CreatePart(h)
	_, _ = part.Write(data)
	_ = mw.Close()

	req := httptest.NewRequest(http.MethodPost, "/api/v1/uploads", &body)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	if cookie != nil {
		req.AddCookie(cookie)
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func assertProblemJSON(t *testing.T, rec *httptest.ResponseRecorder, wantStatus int) openapi.ProblemDetails {
	t.Helper()
	require.Equal(t, wantStatus, rec.Code, "body: %s", rec.Body.String())
	require.Contains(t, rec.Header().Get("Content-Type"), httpserver.ProblemJSONContentType)
	var prob openapi.ProblemDetails
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &prob))
	require.Equal(t, int32(wantStatus), prob.Status)
	require.NotEmpty(t, prob.Title)
	require.NotEmpty(t, prob.Type)
	return prob
}

func TestPostUpload_RequiresAuthAndArticleWriteRole(t *testing.T) {
	env := setupUploadTestEnv(t)

	t.Run("unauthenticated returns 401", func(t *testing.T) {
		rec := doMultipartUpload(env.router, "file", "cover.png", "image/png", samplePNG, nil)
		assertProblemJSON(t, rec, http.StatusUnauthorized)
	})

	t.Run("operator role returns 403", func(t *testing.T) {
		cookie := env.cookieFor(t, "operator-1", 1)
		rec := doMultipartUpload(env.router, "file", "cover.png", "image/png", samplePNG, cookie)
		assertProblemJSON(t, rec, http.StatusForbidden)
	})

	t.Run("must change password returns 403", func(t *testing.T) {
		cookie := env.cookieFor(t, "pwchange-1", 1)
		rec := doMultipartUpload(env.router, "file", "cover.png", "image/png", samplePNG, cookie)
		prob := assertProblemJSON(t, rec, http.StatusForbidden)
		require.Equal(t, "https://gov-portal.local/problems/password-change-required", prob.Type)
	})
}

func TestPostUpload_ValidPNGAndRoundTripServing(t *testing.T) {
	env := setupUploadTestEnv(t)
	cookie := env.cookieFor(t, "editor-1", 1)

	rec := doMultipartUpload(env.router, "file", "My Cover Photo!.bin", "application/octet-stream", samplePNG, cookie)
	require.Equal(t, http.StatusCreated, rec.Code, "body: %s", rec.Body.String())

	var resp openapi.UploadResponse
	require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &resp))
	require.Equal(t, uploads.MIMEPNG, resp.MimeType)
	require.Equal(t, int64(len(samplePNG)), resp.Size)
	require.Contains(t, resp.Url, "/uploads/")
	require.Regexp(t, `^/uploads/[0-9a-f-]{36}-my-cover-photo\.png$`, resp.Url)
	require.Equal(t, "my-cover-photo.png", resp.Filename)

	getReq := httptest.NewRequest(http.MethodGet, resp.Url, nil)
	getRec := httptest.NewRecorder()
	env.router.ServeHTTP(getRec, getReq)
	require.Equal(t, http.StatusOK, getRec.Code, "body: %s", getRec.Body.String())
	require.Equal(t, samplePNG, getRec.Body.Bytes())
	require.Equal(t, uploads.MIMEPNG, getRec.Header().Get("Content-Type"))
	require.Equal(t, "nosniff", getRec.Header().Get("X-Content-Type-Options"))
	require.Equal(t, "default-src 'none'; sandbox", getRec.Header().Get("Content-Security-Policy"))
	require.Equal(t, "public, max-age=31536000, immutable", getRec.Header().Get("Cache-Control"))
}

func makeZipBytes(t *testing.T, files map[string]string) []byte {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for name, content := range files {
		w, err := zw.Create(name)
		require.NoError(t, err)
		_, err = w.Write([]byte(content))
		require.NoError(t, err)
	}
	require.NoError(t, zw.Close())
	return buf.Bytes()
}

func TestPostUpload_AllSupportedImageAndDocumentTypes(t *testing.T) {
	env := setupUploadTestEnv(t)
	cookie := env.cookieFor(t, "admin-1", 1)

	sampleJPEG := []byte{0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 'J', 'F', 'I', 'F', 0x00, 0x01}
	sampleWebP := []byte("RIFF\x1a\x00\x00\x00WEBPVP8 \x0e\x00\x00\x000\x01\x00\x9d\x01*\x01\x00\x01\x00\x00\x00")
	samplePDF := []byte("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n")
	sampleZIP := makeZipBytes(t, map[string]string{"notes.txt": "hello world"})
	sampleDOCX := makeZipBytes(t, map[string]string{
		"[Content_Types].xml": "<Types/>",
		"word/document.xml":   "<w:document/>",
	})
	sampleXLSX := makeZipBytes(t, map[string]string{
		"[Content_Types].xml": "<Types/>",
		"xl/workbook.xml":     "<workbook/>",
	})
	sampleCSV := []byte("kode,nama,nilai\n01,Dinas Kominfo,100\n")

	cases := []struct {
		name       string
		filename   string
		clientMIME string
		data       []byte
		wantMIME   string
		wantExt    string
		wantDisp   string
	}{
		{"jpeg", "photo.jpg", "application/octet-stream", sampleJPEG, uploads.MIMEJPEG, ".jpg", "inline"},
		{"webp", "banner.webp", "application/octet-stream", sampleWebP, uploads.MIMEWebP, ".webp", "inline"},
		{"pdf", "laporan.pdf", "image/png", samplePDF, uploads.MIMEPDF, ".pdf", "attachment"},
		{"zip", "archive.zip", "application/octet-stream", sampleZIP, uploads.MIMEZIP, ".zip", "attachment"},
		{"docx", "surat.docx", "application/octet-stream", sampleDOCX, uploads.MIMEDOCX, ".docx", "attachment"},
		{"xlsx", "anggaran.xlsx", "application/octet-stream", sampleXLSX, uploads.MIMEXLSX, ".xlsx", "attachment"},
		{"csv", "data.csv", "application/octet-stream", sampleCSV, uploads.MIMECSV, ".csv", "attachment"},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := doMultipartUpload(env.router, "file", tc.filename, tc.clientMIME, tc.data, cookie)
			require.Equal(t, http.StatusCreated, rec.Code, "body: %s", rec.Body.String())

			var resp openapi.UploadResponse
			require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &resp))
			require.Equal(t, tc.wantMIME, resp.MimeType)
			require.Equal(t, int64(len(tc.data)), resp.Size)
			require.True(t, len(resp.Url) > len(tc.wantExt))
			require.Equal(t, tc.wantExt, resp.Url[len(resp.Url)-len(tc.wantExt):])

			getReq := httptest.NewRequest(http.MethodGet, resp.Url, nil)
			getRec := httptest.NewRecorder()
			env.router.ServeHTTP(getRec, getReq)
			require.Equal(t, http.StatusOK, getRec.Code)
			require.Equal(t, tc.data, getRec.Body.Bytes())
			require.Equal(t, tc.wantMIME, getRec.Header().Get("Content-Type"))
			require.Contains(t, getRec.Header().Get("Content-Disposition"), tc.wantDisp+";")
		})
	}
}

func TestPostUpload_RejectsSpoofedAndInvalidFiles(t *testing.T) {
	env := setupUploadTestEnv(t)
	cookie := env.cookieFor(t, "editor-1", 1)

	cases := []struct {
		name       string
		field      string
		filename   string
		clientMIME string
		data       []byte
	}{
		{"html disguised as png", "file", "evil.png", "image/png", []byte("<html><script>alert(1)</script></html>")},
		{"svg disguised as jpeg", "file", "evil.jpg", "image/jpeg", []byte(`<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>`)},
		{"html disguised as csv", "file", "evil.csv", "text/csv", []byte("<!DOCTYPE html><html><body>hi</body></html>")},
		{"fake zip header", "file", "fake.zip", "application/zip", []byte("PK\x03\x04not-a-real-zip")},
		{"fake docx header", "file", "fake.docx", uploads.MIMEDOCX, []byte("plain text pretending to be docx")},
		{"binary disguised as csv", "file", "bin.csv", "text/csv", []byte{0x00, 0x01, 0x02, 0x03}},
		{"empty file", "file", "empty.png", "image/png", nil},
		{"wrong form field", "attachment", "cover.png", "image/png", samplePNG},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := doMultipartUpload(env.router, tc.field, tc.filename, tc.clientMIME, tc.data, cookie)
			assertProblemJSON(t, rec, http.StatusBadRequest)
		})
	}
}

func TestPostUpload_EnforcesSizeLimits(t *testing.T) {
	env := setupUploadTestEnv(t)
	cookie := env.cookieFor(t, "editor-1", 1)

	t.Run("image over 5 MB returns 413", func(t *testing.T) {
		oversizedPNG := make([]byte, uploads.MaxImageBytes+1)
		copy(oversizedPNG, samplePNG)
		rec := doMultipartUpload(env.router, "file", "huge.png", "image/png", oversizedPNG, cookie)
		assertProblemJSON(t, rec, http.StatusRequestEntityTooLarge)
	})

	t.Run("document over 1 MB succeeds within 20 MB limit", func(t *testing.T) {
		pdf := make([]byte, (2<<20)+128)
		copy(pdf, "%PDF-1.4\n")
		rec := doMultipartUpload(env.router, "file", "manual.pdf", "application/pdf", pdf, cookie)
		require.Equal(t, http.StatusCreated, rec.Code, "body: %s", rec.Body.String())

		var resp openapi.UploadResponse
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &resp))
		require.Equal(t, uploads.MIMEPDF, resp.MimeType)
		require.Equal(t, int64(len(pdf)), resp.Size)
	})

	t.Run("document over 20 MB returns 413", func(t *testing.T) {
		oversizedPDF := make([]byte, uploads.MaxDocumentBytes+1)
		copy(oversizedPDF, "%PDF-1.4\n")
		rec := doMultipartUpload(env.router, "file", "huge.pdf", "application/pdf", oversizedPDF, cookie)
		assertProblemJSON(t, rec, http.StatusRequestEntityTooLarge)
	})
}

func TestStaticUploads_BlocksTraversalAndUnsafeRequests(t *testing.T) {
	env := setupUploadTestEnv(t)

	require.NoError(t, os.WriteFile(filepath.Join(env.storageDir, ".upload-secret.png"), samplePNG, 0o600))
	require.NoError(t, os.WriteFile(filepath.Join(env.storageDir, "notes.html"), []byte("<script>alert(1)</script>"), 0o600))

	badPaths := []string{
		"/uploads/../secret.png",
		"/uploads/%2e%2e/secret.png",
		"/uploads/..%5csecret.png",
		"/uploads/.upload-secret.png",
		"/uploads/notes.html",
		"/uploads/missing.png",
	}
	for _, p := range badPaths {
		t.Run("GET "+p, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, p, nil)
			rec := httptest.NewRecorder()
			env.router.ServeHTTP(rec, req)
			assertProblemJSON(t, rec, http.StatusNotFound)
		})
	}

	t.Run("DELETE /uploads/file.png returns 405", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodDelete, "/uploads/file.png", nil)
		rec := httptest.NewRecorder()
		env.router.ServeHTTP(rec, req)
		assertProblemJSON(t, rec, http.StatusMethodNotAllowed)
	})
}
