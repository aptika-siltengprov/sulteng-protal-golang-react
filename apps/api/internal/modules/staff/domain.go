package staff

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
)

const (
	RoleAdministrator = "administrator"
	RoleOperator      = "operator"
	RoleEditor        = "editor"

	StatusActive   = "active"
	StatusDisabled = "disabled"
	StatusDeleted  = "deleted"

	AuditActionCreated       = "staff.created"
	AuditActionUpdated       = "staff.updated"
	AuditActionDisabled      = "staff.disabled"
	AuditActionEnabled       = "staff.enabled"
	AuditActionDeleted       = "staff.deleted"
	AuditActionRestored      = "staff.restored"
	AuditActionPasswordReset = "staff.password_reset"

	DefaultPage     = 1
	DefaultPageSize = 10
	MaxPageSize     = 100
)

var (
	ErrNotFound               = errors.New("staff member not found")
	ErrEmailTaken             = errors.New("email address is already in use")
	ErrSelfDisable            = errors.New("administrators cannot disable themselves")
	ErrSelfDelete             = errors.New("administrators cannot delete themselves")
	ErrSelfRoleChange         = errors.New("administrators cannot change their own roles")
	ErrSelfPasswordReset      = errors.New("administrators cannot reset their own password")
	ErrLastActiveAdmin        = errors.New("at least one active administrator must remain")
	ErrResetRequiredToEnable  = errors.New("password reset is required before enabling this staff member")
	ErrAlreadyDeleted         = errors.New("staff member is already deleted")
	ErrNotDeleted             = errors.New("staff member is not deleted")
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

type StaffMember struct {
	ID                        string
	Email                     string
	DisplayName               string
	PasswordHash              *string
	IsActive                  bool
	DeletedAt                 *time.Time
	LastLoginAt               *time.Time
	MustChangePassword        bool
	TempPasswordExpiresAt     *time.Time
	ResetRequiredBeforeEnable bool
	SessionVersion            int
	Roles                     []string
	CreatedAt                 time.Time
	UpdatedAt                 time.Time
}

func (m StaffMember) Status() string {
	if m.DeletedAt != nil {
		return StatusDeleted
	}
	if m.IsActive {
		return StatusActive
	}
	return StatusDisabled
}

func (m StaffMember) HasRole(role string) bool {
	return slices.Contains(m.Roles, role)
}

type ListFilter struct {
	Search   string
	Role     string
	Status   string
	Page     int
	PageSize int
}

type ListResult struct {
	Items      []StaffMember
	Page       int
	PageSize   int
	TotalItems int64
	TotalPages int
}

type CreateInput struct {
	ActorID                   string
	DisplayName               string
	Email                     string
	Roles                     []string
	TemporaryPassword         string
	PasswordHash              *string
	MustChangePassword        bool
	TempPasswordExpiresAt     *time.Time
	ResetRequiredBeforeEnable bool
}

type UpdateInput struct {
	ActorID     string
	ID          string
	DisplayName *string
	Email       *string
	Roles       []string
}

type AuditEntry struct {
	ID                  string
	ActorID             *string
	TargetStaffMemberID string
	Action              string
	Metadata            map[string]any
	CreatedAt           time.Time
}

type Store interface {
	GetByEmail(ctx context.Context, email string) (StaffMember, error)
	GetByID(ctx context.Context, id string) (StaffMember, error)
	List(ctx context.Context, filter ListFilter) (ListResult, error)
	Create(ctx context.Context, input CreateInput) (StaffMember, error)
	Update(ctx context.Context, input UpdateInput) (StaffMember, error)
	Disable(ctx context.Context, actorID, id string) (StaffMember, error)
	Enable(ctx context.Context, actorID, id string) (StaffMember, error)
	SoftDelete(ctx context.Context, actorID, id string) (StaffMember, error)
	Restore(ctx context.Context, actorID, id string) (StaffMember, error)
	ResetPassword(ctx context.Context, actorID, id, passwordHash string, expiresAt time.Time) (StaffMember, error)
	RecordAudit(ctx context.Context, entry AuditEntry) (AuditEntry, error)
	ListAuditByTarget(ctx context.Context, targetID string) ([]AuditEntry, error)
}

func NormalizeEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

func IsValidRole(role string) bool {
	switch role {
	case RoleAdministrator, RoleOperator, RoleEditor:
		return true
	default:
		return false
	}
}

func NormalizeRoles(roles []string) ([]string, error) {
	if len(roles) == 0 {
		return nil, ValidationError{Detail: "At least one role is required."}
	}
	seen := make(map[string]struct{}, len(roles))
	out := make([]string, 0, len(roles))
	for _, r := range roles {
		norm := strings.ToLower(strings.TrimSpace(r))
		if !IsValidRole(norm) {
			return nil, ValidationError{Detail: "Roles must be administrator, operator, or editor."}
		}
		if _, ok := seen[norm]; ok {
			continue
		}
		seen[norm] = struct{}{}
		out = append(out, norm)
	}
	slices.Sort(out)
	return out, nil
}

func isSelfAction(actorID, targetID string) bool {
	actor := strings.TrimSpace(actorID)
	target := strings.TrimSpace(targetID)
	return actor != "" && actor == target
}
