package staff

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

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
