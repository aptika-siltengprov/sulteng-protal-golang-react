package staff

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func (r *Repository) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return ErrNotFound
	}
	return r.queries.UpdateStaffMemberLastLogin(ctx, gendb.UpdateStaffMemberLastLoginParams{
		ID:          pgID,
		LastLoginAt: pgtype.Timestamptz{Time: at.UTC(), Valid: true},
	})
}

type UpsertInput struct {
	Email        string
	DisplayName  string
	PasswordHash *string
	IsActive     bool
	RoleName     string
}

func (r *Repository) UpsertWithRole(ctx context.Context, input UpsertInput) (StaffMember, error) {
	var member StaffMember
	err := r.withTx(ctx, func(q *gendb.Queries) error {
		role, err := q.GetRoleByName(ctx, input.RoleName)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return fmt.Errorf("role %q not found: %w", input.RoleName, ErrNotFound)
			}
			return fmt.Errorf("get role %q: %w", input.RoleName, err)
		}

		newID, err := platformdb.NewUUIDv7()
		if err != nil {
			return fmt.Errorf("generate staff member id: %w", err)
		}

		row, err := q.UpsertStaffMember(ctx, gendb.UpsertStaffMemberParams{
			ID:           newID,
			Email:        NormalizeEmail(input.Email),
			DisplayName:  input.DisplayName,
			PasswordHash: platformdb.ToPgText(input.PasswordHash),
			IsActive:     input.IsActive,
		})
		if err != nil {
			return fmt.Errorf("upsert staff member: %w", err)
		}

		if err := q.AssignStaffMemberRole(ctx, gendb.AssignStaffMemberRoleParams{
			StaffMemberID: row.ID,
			RoleID:        role.ID,
		}); err != nil {
			return fmt.Errorf("assign role %q: %w", input.RoleName, err)
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) Create(ctx context.Context, input CreateInput) (StaffMember, error) {
	roles, err := NormalizeRoles(input.Roles)
	if err != nil {
		return StaffMember{}, err
	}
	email := NormalizeEmail(input.Email)
	displayName := strings.TrimSpace(input.DisplayName)

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		newID, err := platformdb.NewUUIDv7()
		if err != nil {
			return fmt.Errorf("generate staff member id: %w", err)
		}

		row, err := q.CreateStaffMember(ctx, gendb.CreateStaffMemberParams{
			ID:                        newID,
			Email:                     email,
			DisplayName:               displayName,
			PasswordHash:              platformdb.ToPgText(input.PasswordHash),
			IsActive:                  true,
			MustChangePassword:        input.MustChangePassword,
			TempPasswordExpiresAt:     platformdb.ToNullTimestamptz(input.TempPasswordExpiresAt),
			ResetRequiredBeforeEnable: input.ResetRequiredBeforeEnable,
		})
		if err != nil {
			if platformdb.IsUniqueViolation(err) {
				return ErrEmailTaken
			}
			return fmt.Errorf("create staff member: %w", err)
		}

		if err := replaceRoles(ctx, q, row.ID, roles); err != nil {
			return err
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(input.ActorID),
			TargetStaffMemberID: row.ID.String(),
			Action:              AuditActionCreated,
			Metadata: map[string]any{
				"email":       email,
				"displayName": displayName,
				"roles":       roles,
			},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) Update(ctx context.Context, input UpdateInput) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(input.ID)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		// Serialize role-change checks that could affect the last active administrator.
		if input.Roles != nil {
			if err := q.AcquireStaffAdminLock(ctx); err != nil {
				return fmt.Errorf("acquire admin lock: %w", err)
			}
		}

		current, err := loadNonDeletedStaffMemberForUpdate(ctx, q, pgID)
		if err != nil {
			return err
		}

		nextName := current.DisplayName
		nameChanged := false
		if input.DisplayName != nil {
			candidate := strings.TrimSpace(*input.DisplayName)
			if candidate != current.DisplayName {
				nextName = candidate
				nameChanged = true
			}
		}
		nextEmail := current.Email
		emailChanged := false
		if input.Email != nil {
			candidate := NormalizeEmail(*input.Email)
			if candidate != current.Email {
				nextEmail = candidate
				emailChanged = true
			}
		}

		nextRoles := current.Roles
		rolesChanged := false
		if input.Roles != nil {
			normalizedRoles, err := NormalizeRoles(input.Roles)
			if err != nil {
				return err
			}
			if !slices.Equal(normalizedRoles, current.Roles) {
				rolesChanged = true
				nextRoles = normalizedRoles
			}
		}

		if !nameChanged && !emailChanged && !rolesChanged {
			member = current
			return nil
		}

		if rolesChanged && isSelfAction(input.ActorID, current.ID) {
			return ErrSelfRoleChange
		}
		if rolesChanged && !slices.Contains(nextRoles, RoleAdministrator) {
			if err := ensureNotLastActiveAdmin(ctx, q, current); err != nil {
				return err
			}
		}

		bumpSession := emailChanged || rolesChanged
		updatedRow, err := q.UpdateStaffMemberDetails(ctx, gendb.UpdateStaffMemberDetailsParams{
			ID:                 pgID,
			Email:              nextEmail,
			DisplayName:        nextName,
			BumpSessionVersion: bumpSession,
		})
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return resolveNonDeletedRejection(ctx, q, pgID)
			}
			if platformdb.IsUniqueViolation(err) {
				return ErrEmailTaken
			}
			return fmt.Errorf("update staff member: %w", err)
		}

		if rolesChanged {
			if err := replaceRoles(ctx, q, pgID, nextRoles); err != nil {
				return err
			}
		}

		changedFields := make([]string, 0, 3)
		if nameChanged {
			changedFields = append(changedFields, "displayName")
		}
		if emailChanged {
			changedFields = append(changedFields, "email")
		}
		if rolesChanged {
			changedFields = append(changedFields, "roles")
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(input.ActorID),
			TargetStaffMemberID: current.ID,
			Action:              AuditActionUpdated,
			Metadata: map[string]any{
				"changedFields":    changedFields,
				"sessionRevoked":   bumpSession,
				"previousEmail":    current.Email,
				"newEmail":         nextEmail,
				"previousRoles":    current.Roles,
				"newRoles":         nextRoles,
				"previousName":     current.DisplayName,
				"newDisplayName":   nextName,
				"rolesWereUpdated": rolesChanged,
			},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(updatedRow))
		return err
	})
	return member, err
}

func (r *Repository) Disable(ctx context.Context, actorID, id string) (StaffMember, error) {
	if isSelfAction(actorID, id) {
		return StaffMember{}, ErrSelfDisable
	}
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		if err := q.AcquireStaffAdminLock(ctx); err != nil {
			return fmt.Errorf("acquire admin lock: %w", err)
		}

		current, err := loadNonDeletedStaffMemberForUpdate(ctx, q, pgID)
		if err != nil {
			return err
		}
		if !current.IsActive {
			member = current
			return nil
		}

		if err := ensureNotLastActiveAdmin(ctx, q, current); err != nil {
			return err
		}

		row, err := q.DisableStaffMember(ctx, pgID)
		if err != nil {
			return fmt.Errorf("disable staff member: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: current.ID,
			Action:              AuditActionDisabled,
			Metadata:            map[string]any{"sessionRevoked": true},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) Enable(ctx context.Context, actorID, id string) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		current, err := loadNonDeletedStaffMemberForUpdate(ctx, q, pgID)
		if err != nil {
			return err
		}
		if current.ResetRequiredBeforeEnable {
			return ErrResetRequiredToEnable
		}
		if current.IsActive {
			member = current
			return nil
		}

		row, err := q.EnableStaffMember(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return resolveEnableRejection(ctx, q, pgID)
			}
			return fmt.Errorf("enable staff member: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: current.ID,
			Action:              AuditActionEnabled,
			Metadata:            map[string]any{},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) SoftDelete(ctx context.Context, actorID, id string) (StaffMember, error) {
	if isSelfAction(actorID, id) {
		return StaffMember{}, ErrSelfDelete
	}
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		if err := q.AcquireStaffAdminLock(ctx); err != nil {
			return fmt.Errorf("acquire admin lock: %w", err)
		}

		current, err := loadNonDeletedStaffMemberForUpdate(ctx, q, pgID)
		if err != nil {
			return err
		}

		if err := ensureNotLastActiveAdmin(ctx, q, current); err != nil {
			return err
		}

		row, err := q.SoftDeleteStaffMember(ctx, pgID)
		if err != nil {
			return fmt.Errorf("soft delete staff member: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: current.ID,
			Action:              AuditActionDeleted,
			Metadata: map[string]any{
				"sessionRevoked": true,
				"preservedEmail": current.Email,
				"preservedRoles": current.Roles,
			},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) Restore(ctx context.Context, actorID, id string) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		currentRow, err := q.GetStaffMemberByIDForUpdate(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("get staff member: %w", err)
		}
		if !currentRow.DeletedAt.Valid {
			return ErrNotDeleted
		}

		row, err := q.RestoreStaffMember(ctx, pgID)
		if err != nil {
			return fmt.Errorf("restore staff member: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: currentRow.ID.String(),
			Action:              AuditActionRestored,
			Metadata:            map[string]any{"resetRequiredBeforeEnable": true},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) ResetPassword(ctx context.Context, actorID, id, passwordHash string, expiresAt time.Time) (StaffMember, error) {
	if isSelfAction(actorID, id) {
		return StaffMember{}, ErrSelfPasswordReset
	}
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		current, err := loadNonDeletedStaffMemberForUpdate(ctx, q, pgID)
		if err != nil {
			return err
		}

		row, err := q.ResetStaffMemberPassword(ctx, gendb.ResetStaffMemberPasswordParams{
			ID:                    pgID,
			PasswordHash:          platformdb.ToPgText(&passwordHash),
			TempPasswordExpiresAt: pgtype.Timestamptz{Time: expiresAt.UTC(), Valid: true},
		})
		if err != nil {
			return fmt.Errorf("reset staff member password: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: current.ID,
			Action:              AuditActionPasswordReset,
			Metadata: map[string]any{
				"sessionRevoked":          true,
				"clearedResetRequirement": current.ResetRequiredBeforeEnable,
				"tempPasswordExpiresAt":   expiresAt.UTC().Format(time.RFC3339),
			},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow(row))
		return err
	})
	return member, err
}

func (r *Repository) ChangePassword(ctx context.Context, id string, expectedSessionVersion int, passwordHash string) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	row, err := r.queries.ChangeStaffMemberPassword(ctx, gendb.ChangeStaffMemberPasswordParams{
		ID:                     pgID,
		PasswordHash:           platformdb.ToPgText(&passwordHash),
		ExpectedSessionVersion: int32(expectedSessionVersion),
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("change staff member password: %w", err)
	}
	return hydrateFromRow(ctx, r.queries, staffRow(row))
}
