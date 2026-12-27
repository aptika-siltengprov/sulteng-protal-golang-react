package staff

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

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
