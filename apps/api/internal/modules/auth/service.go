package auth

import (
	"context"
	"errors"
	"fmt"
	"net/mail"
	"strings"
	"time"

	platformauth "museum-portal/api/internal/platform/auth"
)

type ServiceOption func(*Service)

func WithPasswordHasher(hasher platformauth.PasswordHasher) ServiceOption {
	return func(s *Service) {
		if hasher != nil {
			s.hasher = hasher
		}
	}
}

func WithPasswordChanger(changer PasswordChanger) ServiceOption {
	return func(s *Service) {
		s.changer = changer
	}
}

func WithServiceClock(now func() time.Time) ServiceOption {
	return func(s *Service) {
		if now != nil {
			s.now = now
		}
	}
}

type Service struct {
	staff    StaffReader
	verifier platformauth.PasswordVerifier
	hasher   platformauth.PasswordHasher
	changer  PasswordChanger
	now      func() time.Time
}

func NewService(staff StaffReader, verifier platformauth.PasswordVerifier, opts ...ServiceOption) *Service {
	s := &Service{
		staff:    staff,
		verifier: verifier,
		hasher:   platformauth.NewArgon2idHasher(),
		now:      time.Now,
	}
	for _, opt := range opts {
		opt(s)
	}
	return s
}

func (s *Service) Login(ctx context.Context, email, password string) (StaffRecord, error) {
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))
	if normalizedEmail == "" {
		return StaffRecord{}, ValidationError{Detail: "Email is required."}
	}
	addr, err := mail.ParseAddress(normalizedEmail)
	if err != nil || addr.Address != normalizedEmail {
		return StaffRecord{}, ValidationError{Detail: "Email must be a valid email address."}
	}
	if password == "" {
		return StaffRecord{}, ValidationError{Detail: "Password is required."}
	}

	record, err := s.staff.GetByEmail(ctx, normalizedEmail)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			_ = s.verifier.VerifyDummy(password)
			return StaffRecord{}, ErrInvalidCredentials
		}
		return StaffRecord{}, err
	}

	if record.PasswordHash == nil || *record.PasswordHash == "" {
		_ = s.verifier.VerifyDummy(password)
		return StaffRecord{}, ErrInvalidCredentials
	}

	ok, err := s.verifier.Verify(password, *record.PasswordHash)
	if err != nil {
		return StaffRecord{}, ErrInvalidCredentials
	}
	if !ok || !record.IsActive || record.DeletedAt != nil {
		return StaffRecord{}, ErrInvalidCredentials
	}
	if platformauth.IsTempPasswordExpired(record.MustChangePassword, record.TempPasswordExpiresAt, s.now().UTC()) {
		return StaffRecord{}, ErrTempPasswordExpired
	}

	if record.Roles == nil {
		record.Roles = []string{}
	}
	return record, nil
}

func (s *Service) CurrentStaff(ctx context.Context, id string) (StaffRecord, error) {
	if strings.TrimSpace(id) == "" {
		return StaffRecord{}, ErrUnauthorized
	}

	record, err := s.staff.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffRecord{}, ErrUnauthorized
		}
		return StaffRecord{}, err
	}

	if !record.IsActive || record.DeletedAt != nil {
		return StaffRecord{}, ErrUnauthorized
	}
	if platformauth.IsTempPasswordExpired(record.MustChangePassword, record.TempPasswordExpiresAt, s.now().UTC()) {
		return StaffRecord{}, ErrTempPasswordExpired
	}

	if record.Roles == nil {
		record.Roles = []string{}
	}
	return record, nil
}

func (s *Service) ChangePassword(ctx context.Context, staffID string, sessionVersion int, currentPassword, newPassword string) (StaffRecord, error) {
	if strings.TrimSpace(staffID) == "" {
		return StaffRecord{}, ErrUnauthorized
	}

	record, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffRecord{}, ErrUnauthorized
		}
		return StaffRecord{}, err
	}

	if !record.IsActive || record.DeletedAt != nil {
		return StaffRecord{}, ErrUnauthorized
	}
	if record.SessionVersion > 0 && sessionVersion != record.SessionVersion {
		return StaffRecord{}, ErrUnauthorized
	}
	if platformauth.IsTempPasswordExpired(record.MustChangePassword, record.TempPasswordExpiresAt, s.now().UTC()) {
		return StaffRecord{}, ErrTempPasswordExpired
	}

	if record.PasswordHash == nil || *record.PasswordHash == "" {
		return StaffRecord{}, ErrUnauthorized
	}

	if !record.MustChangePassword {
		if currentPassword == "" {
			return StaffRecord{}, ValidationError{Detail: "Current password is required."}
		}
		ok, err := s.verifier.Verify(currentPassword, *record.PasswordHash)
		if err != nil || !ok {
			return StaffRecord{}, ErrInvalidCurrentPassword
		}
	}

	if err := platformauth.ValidatePasswordPolicy(newPassword); err != nil {
		return StaffRecord{}, ValidationError{Detail: err.Error()}
	}

	reused, err := s.verifier.Verify(newPassword, *record.PasswordHash)
	if err != nil {
		return StaffRecord{}, fmt.Errorf("verify password reuse: %w", err)
	}
	if reused {
		return StaffRecord{}, ErrPasswordReuse
	}

	if s.changer == nil {
		return StaffRecord{}, errors.New("password changer is not configured")
	}

	newHash, err := s.hasher.Hash(newPassword)
	if err != nil {
		return StaffRecord{}, fmt.Errorf("hash new password: %w", err)
	}

	updated, err := s.changer.ChangePassword(ctx, record.ID, record.SessionVersion, newHash)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffRecord{}, ErrUnauthorized
		}
		return StaffRecord{}, err
	}
	if updated.Roles == nil {
		updated.Roles = []string{}
	}
	return updated, nil
}
