package staff

import (
	"context"
	"errors"
	"fmt"
	"net/mail"
	"strings"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type ServiceOption func(*Service)

func WithPasswordHasher(hasher platformauth.PasswordHasher) ServiceOption {
	return func(s *Service) {
		if hasher != nil {
			s.hasher = hasher
		}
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
	store  Store
	hasher platformauth.PasswordHasher
	now    func() time.Time
}

func NewService(store Store, opts ...ServiceOption) *Service {
	s := &Service{
		store:  store,
		hasher: platformauth.NewArgon2idHasher(),
		now:    time.Now,
	}
	for _, opt := range opts {
		opt(s)
	}
	return s
}

func (s *Service) AuthenticateAdmin(ctx context.Context, staffID string, sessionVersion int) (StaffMember, error) {
	if strings.TrimSpace(staffID) == "" {
		return StaffMember{}, ErrUnauthorized
	}

	member, err := s.store.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffMember{}, ErrUnauthorized
		}
		return StaffMember{}, err
	}

	if err := platformauth.ValidateSessionIdentity(platformauth.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, sessionVersion, s.now()); err != nil {
		if errors.Is(err, platformauth.ErrPasswordChangeRequired) {
			return StaffMember{}, ErrPasswordChangeRequired
		}
		return StaffMember{}, ErrUnauthorized
	}
	if !member.HasRole(RoleAdministrator) {
		return StaffMember{}, ErrForbidden
	}

	return member, nil
}

func (s *Service) List(ctx context.Context, filter ListFilter) (ListResult, error) {
	role := strings.ToLower(strings.TrimSpace(filter.Role))
	if role != "" && !IsValidRole(role) {
		return ListResult{}, ValidationError{Detail: "Role filter must be administrator, operator, or editor."}
	}

	status := strings.ToLower(strings.TrimSpace(filter.Status))
	if status != "" && status != StatusActive && status != StatusDisabled && status != StatusDeleted {
		return ListResult{}, ValidationError{Detail: "Status filter must be active, disabled, or deleted."}
	}

	page := filter.Page
	if page == 0 {
		page = DefaultPage
	}
	if page < 1 {
		return ListResult{}, ValidationError{Detail: "Page must be at least 1."}
	}

	pageSize := filter.PageSize
	if pageSize == 0 {
		pageSize = DefaultPageSize
	}
	if pageSize < 1 || pageSize > MaxPageSize {
		return ListResult{}, ValidationError{Detail: "Page size must be between 1 and 100."}
	}

	return s.store.List(ctx, ListFilter{
		Search:   strings.TrimSpace(filter.Search),
		Role:     role,
		Status:   status,
		Page:     page,
		PageSize: pageSize,
	})
}

func (s *Service) GetByID(ctx context.Context, id string) (StaffMember, error) {
	return s.store.GetByID(ctx, strings.TrimSpace(id))
}

func (s *Service) Create(ctx context.Context, input CreateInput) (StaffMember, error) {
	displayName := strings.TrimSpace(input.DisplayName)
	if displayName == "" {
		return StaffMember{}, ValidationError{Detail: "Full name is required."}
	}

	email, err := validateEmail(input.Email)
	if err != nil {
		return StaffMember{}, err
	}

	roles, err := NormalizeRoles(input.Roles)
	if err != nil {
		return StaffMember{}, err
	}

	hash, expiresAt, err := s.prepareTemporaryPassword(input.TemporaryPassword)
	if err != nil {
		return StaffMember{}, err
	}

	return s.store.Create(ctx, CreateInput{
		ActorID:                   input.ActorID,
		DisplayName:               displayName,
		Email:                     email,
		Roles:                     roles,
		PasswordHash:              &hash,
		MustChangePassword:        true,
		TempPasswordExpiresAt:     &expiresAt,
		ResetRequiredBeforeEnable: false,
	})
}

func (s *Service) Update(ctx context.Context, input UpdateInput) (StaffMember, error) {
	var nextName *string
	if input.DisplayName != nil {
		trimmed := strings.TrimSpace(*input.DisplayName)
		if trimmed == "" {
			return StaffMember{}, ValidationError{Detail: "Full name is required."}
		}
		nextName = &trimmed
	}

	var nextEmail *string
	if input.Email != nil {
		validated, err := validateEmail(*input.Email)
		if err != nil {
			return StaffMember{}, err
		}
		nextEmail = &validated
	}

	var nextRoles []string
	if input.Roles != nil {
		normalized, err := NormalizeRoles(input.Roles)
		if err != nil {
			return StaffMember{}, err
		}
		nextRoles = normalized
	}

	return s.store.Update(ctx, UpdateInput{
		ActorID:     input.ActorID,
		ID:          strings.TrimSpace(input.ID),
		DisplayName: nextName,
		Email:       nextEmail,
		Roles:       nextRoles,
	})
}

func (s *Service) Disable(ctx context.Context, actorID, id string) (StaffMember, error) {
	actor := strings.TrimSpace(actorID)
	targetID := strings.TrimSpace(id)
	if isSelfAction(actor, targetID) {
		return StaffMember{}, ErrSelfDisable
	}
	return s.store.Disable(ctx, actor, targetID)
}

func (s *Service) Enable(ctx context.Context, actorID, id string) (StaffMember, error) {
	return s.store.Enable(ctx, strings.TrimSpace(actorID), strings.TrimSpace(id))
}

func (s *Service) SoftDelete(ctx context.Context, actorID, id string) (StaffMember, error) {
	actor := strings.TrimSpace(actorID)
	targetID := strings.TrimSpace(id)
	if isSelfAction(actor, targetID) {
		return StaffMember{}, ErrSelfDelete
	}
	return s.store.SoftDelete(ctx, actor, targetID)
}

func (s *Service) Restore(ctx context.Context, actorID, id string) (StaffMember, error) {
	return s.store.Restore(ctx, strings.TrimSpace(actorID), strings.TrimSpace(id))
}

func (s *Service) ResetPassword(ctx context.Context, actorID, id, temporaryPassword string) (StaffMember, error) {
	actor := strings.TrimSpace(actorID)
	targetID := strings.TrimSpace(id)
	if isSelfAction(actor, targetID) {
		return StaffMember{}, ErrSelfPasswordReset
	}

	hash, expiresAt, err := s.prepareTemporaryPassword(temporaryPassword)
	if err != nil {
		return StaffMember{}, err
	}
	return s.store.ResetPassword(ctx, actor, targetID, hash, expiresAt)
}

func (s *Service) prepareTemporaryPassword(raw string) (string, time.Time, error) {
	if err := platformauth.ValidatePasswordPolicy(raw); err != nil {
		return "", time.Time{}, ValidationError{Detail: err.Error()}
	}

	hash, err := s.hasher.Hash(raw)
	if err != nil {
		return "", time.Time{}, fmt.Errorf("hash temporary password: %w", err)
	}
	return hash, s.now().UTC().Add(platformauth.TempPasswordTTL), nil
}

func validateEmail(raw string) (string, error) {
	email := NormalizeEmail(raw)
	if email == "" {
		return "", ValidationError{Detail: "Email is required."}
	}
	addr, err := mail.ParseAddress(email)
	if err != nil || addr.Address != email {
		return "", ValidationError{Detail: "Email must be a valid email address."}
	}
	return email, nil
}
