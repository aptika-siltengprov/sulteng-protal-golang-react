package auth

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
)

var (
	ErrNotFound               = errors.New("not found")
	ErrUnauthorized           = errors.New("unauthorized")
	ErrPasswordChangeRequired = errors.New("password change required")
)

type IdentityReader interface {
	GetByID(ctx context.Context, id string) (StaffIdentity, error)
}

type SessionAuthenticator struct {
	reader IdentityReader
}

func NewSessionAuthenticator(reader IdentityReader) *SessionAuthenticator {
	return &SessionAuthenticator{reader: reader}
}

func (a *SessionAuthenticator) Authenticate(ctx context.Context, staffID string, sessionVersion int, now time.Time) (StaffIdentity, error) {
	if a == nil || a.reader == nil || strings.TrimSpace(staffID) == "" {
		return StaffIdentity{}, ErrUnauthorized
	}

	identity, err := a.reader.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}

	if err := ValidateSessionIdentity(identity, sessionVersion, now); err != nil {
		return StaffIdentity{}, err
	}
	return identity, nil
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

func ValidateSessionIdentity(identity StaffIdentity, sessionVersion int, now time.Time) error {
	if !identity.IsActive || identity.DeletedAt != nil {
		return ErrUnauthorized
	}
	if identity.SessionVersion > 0 && sessionVersion != identity.SessionVersion {
		return ErrUnauthorized
	}
	if identity.MustChangePassword {
		if IsTempPasswordExpired(identity.MustChangePassword, identity.TempPasswordExpiresAt, now.UTC()) {
			return ErrUnauthorized
		}
		return ErrPasswordChangeRequired
	}
	return nil
}
