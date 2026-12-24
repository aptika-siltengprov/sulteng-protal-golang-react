package auth

import (
	"context"
	"errors"
	"time"

	platformsession "museum-portal/api/internal/platform/session"
)

const (
	SessionStaffMemberIDKey = platformsession.StaffMemberIDKey
	SessionExpiresAtKey     = platformsession.ExpiresAtKey
	SessionVersionKey       = platformsession.VersionKey
)

var (
	// Returned when email, password, or Staff Member status prevents login.
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrUnauthorized       = errors.New("unauthorized")
	ErrNotFound           = errors.New("staff member not found")
)

type ValidationError struct {
	Detail string
}

func (e ValidationError) Error() string {
	return e.Detail
}

type StaffRecord struct {
	ID             string
	Email          string
	DisplayName    string
	PasswordHash   *string
	IsActive       bool
	DeletedAt      *time.Time
	SessionVersion int
	Roles          []string
}

type StaffReader interface {
	GetByEmail(ctx context.Context, email string) (StaffRecord, error)
	GetByID(ctx context.Context, id string) (StaffRecord, error)
}

type LoginRecorder interface {
	UpdateLastLogin(ctx context.Context, id string, at time.Time) error
}
