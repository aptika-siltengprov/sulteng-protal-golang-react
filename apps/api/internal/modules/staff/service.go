package staff

import (
	"context"
	"errors"
	"net/mail"
	"strings"
)

type Service struct {
	store Store
}

func NewService(store Store) *Service {
	return &Service{store: store}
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

	if !member.IsActive || member.DeletedAt != nil {
		return StaffMember{}, ErrUnauthorized
	}
	if member.SessionVersion > 0 && sessionVersion != member.SessionVersion {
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
		return ListResult{}, ValidationError{Detail: "Role filter must be administrator, curator, or editor."}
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

	return s.store.Create(ctx, CreateInput{
		ActorID:                   input.ActorID,
		DisplayName:               displayName,
		Email:                     email,
		Roles:                     roles,
		PasswordHash:              nil,
		MustChangePassword:        true,
		TempPasswordExpiresAt:     nil,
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
