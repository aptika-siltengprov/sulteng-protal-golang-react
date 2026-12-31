package uploads

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"gov-portal/api/internal/platform/httpserver"
)

func StaticHandler(baseDir string) (http.Handler, error) {
	absBase, err := filepath.Abs(baseDir)
	if err != nil {
		return nil, fmt.Errorf("resolve uploads base dir: %w", err)
	}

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
			writeNotFound(w, r)
			return
		}

		clean := filepath.Clean(rawKey)
		full := filepath.Join(absBase, clean)
		if !strings.HasPrefix(full, absBase+string(os.PathSeparator)) {
			writeNotFound(w, r)
			return
		}

		f, err := os.Open(full)
		if err != nil {
			writeNotFound(w, r)
			return
		}
		defer func() { _ = f.Close() }()

		info, err := f.Stat()
		if err != nil || !info.Mode().IsRegular() {
			writeNotFound(w, r)
			return
		}

		mimeType, isImage, ok := ContentInfoForExt(filepath.Ext(info.Name()))
		if !ok {
			writeNotFound(w, r)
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
	}), nil
}

func writeNotFound(w http.ResponseWriter, r *http.Request) {
	httpserver.WriteProblem(w, httpserver.ProblemDetails{
		Type:     "https://gov-portal.local/problems/not-found",
		Title:    "Not Found",
		Status:   http.StatusNotFound,
		Detail:   "The requested file was not found.",
		Instance: r.URL.Path,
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
