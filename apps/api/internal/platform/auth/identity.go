package auth

import (
	"errors"
	"slices"
	"time"
)

var (
	ErrUnauthorized           = errors.New("unauthorized")
	ErrPasswordChangeRequired = errors.New("password change required")
)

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
