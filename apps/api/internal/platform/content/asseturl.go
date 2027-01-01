package content

import (
	"errors"
	"net/url"
	"strings"
)

func IsSafeUploadPath(raw string) bool {
	if !strings.HasPrefix(raw, "/uploads/") || len(raw) <= len("/uploads/") {
		return false
	}
	if strings.Contains(raw, "..") || strings.Contains(raw, `\`) || strings.ContainsAny(raw, "\r\n\t ") {
		return false
	}
	return true
}

func ValidateAssetURL(fieldName string, raw *string) error {
	if raw == nil || strings.TrimSpace(*raw) == "" {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if IsSafeUploadPath(trimmed) {
		return nil
	}
	u, err := url.Parse(trimmed)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return errors.New(fieldName + " must be a valid http://, https://, or /uploads/ URL.")
	}
	return nil
}
