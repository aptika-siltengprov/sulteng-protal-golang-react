package auth

import (
	"errors"
	"time"
	"unicode"
)

const (
	MinPasswordLength = 8
	TempPasswordTTL   = 24 * time.Hour
)

var (
	ErrPasswordTooShort     = errors.New("password must be at least 8 characters long")
	ErrPasswordMissingUpper = errors.New("password must include at least one uppercase letter")
	ErrPasswordMissingLower = errors.New("password must include at least one lowercase letter")
	ErrPasswordMissingDigit = errors.New("password must include at least one digit")
)

func ValidatePasswordPolicy(password string) error {
	runes := []rune(password)
	if len(runes) < MinPasswordLength {
		return ErrPasswordTooShort
	}

	var hasUpper, hasLower, hasDigit bool
	for _, r := range runes {
		switch {
		case unicode.IsUpper(r):
			hasUpper = true
		case unicode.IsLower(r):
			hasLower = true
		case unicode.IsDigit(r):
			hasDigit = true
		}
	}

	if !hasUpper {
		return ErrPasswordMissingUpper
	}
	if !hasLower {
		return ErrPasswordMissingLower
	}
	if !hasDigit {
		return ErrPasswordMissingDigit
	}
	return nil
}

func IsTempPasswordExpired(mustChange bool, expiresAt *time.Time, now time.Time) bool {
	return mustChange && expiresAt != nil && !expiresAt.After(now)
}
