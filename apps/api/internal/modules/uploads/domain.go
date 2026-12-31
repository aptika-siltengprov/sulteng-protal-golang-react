package uploads

import (
	"context"
	"errors"
	"slices"
	"time"
)

const (
	RoleAdministrator = "administrator"
	RoleEditor        = "editor"

	MaxImageBytes    int64 = 5 << 20
	MaxDocumentBytes int64 = 20 << 20

	MIMEJPEG = "image/jpeg"
	MIMEPNG  = "image/png"
	MIMEWebP = "image/webp"
	MIMEPDF  = "application/pdf"
	MIMEZIP  = "application/zip"
	MIMEDOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
	MIMEXLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
	MIMECSV  = "text/csv"
)

var (
	ErrNotFound               = errors.New("staff member not found")
	ErrUnauthorized           = errors.New("unauthorized")
	ErrForbidden              = errors.New("forbidden")
	ErrPasswordChangeRequired = errors.New("password change required before accessing this resource")
)

type ValidationError struct {
	Detail string
}

func (e ValidationError) Error() string {
	return e.Detail
}

type PayloadTooLargeError struct {
	Detail string
}

func (e PayloadTooLargeError) Error() string {
	return e.Detail
}

type StaffIdentity struct {
	ID                    string
	IsActive              bool
	DeletedAt             *time.Time
	MustChangePassword    bool
	TempPasswordExpiresAt *time.Time
	SessionVersion        int
	Roles                 []string
}

func (s StaffIdentity) HasRole(role string) bool {
	return slices.Contains(s.Roles, role)
}

func (s StaffIdentity) CanManageArticles() bool {
	return s.HasRole(RoleAdministrator) || s.HasRole(RoleEditor)
}

type StaffAuthenticator interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

type Result struct {
	URL      string
	Filename string
	MIMEType string
	Size     int64
}
