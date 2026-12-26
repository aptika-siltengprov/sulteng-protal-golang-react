package staff

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

type txBeginner interface {
	Begin(ctx context.Context) (pgx.Tx, error)
}

type Repository struct {
	dbtx    gendb.DBTX
	queries *gendb.Queries
}

func NewRepository(dbtx gendb.DBTX) *Repository {
	return &Repository{
		dbtx:    dbtx,
		queries: gendb.New(dbtx),
	}
}

func (r *Repository) withTx(ctx context.Context, fn func(q *gendb.Queries) error) error {
	if b, ok := r.dbtx.(txBeginner); ok {
		tx, err := b.Begin(ctx)
		if err != nil {
			return fmt.Errorf("begin transaction: %w", err)
		}
		defer func() { _ = tx.Rollback(ctx) }()
		if err := fn(r.queries.WithTx(tx)); err != nil {
			return err
		}
		if err := tx.Commit(ctx); err != nil {
			return fmt.Errorf("commit transaction: %w", err)
		}
		return nil
	}
	return fn(r.queries)
}

type staffRow = gendb.GetStaffMemberByIDRow

func loadNonDeletedStaffMemberForUpdate(ctx context.Context, q *gendb.Queries, pgID pgtype.UUID) (StaffMember, error) {
	row, err := q.GetStaffMemberByIDForUpdate(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("get staff member: %w", err)
	}
	if row.DeletedAt.Valid {
		return StaffMember{}, ErrAlreadyDeleted
	}
	return hydrateFromRow(ctx, q, staffRow(row))
}

func resolveNonDeletedRejection(ctx context.Context, q *gendb.Queries, pgID pgtype.UUID) error {
	row, err := q.GetStaffMemberByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		return fmt.Errorf("get staff member: %w", err)
	}
	if row.DeletedAt.Valid {
		return ErrAlreadyDeleted
	}
	return ErrNotFound
}

func resolveEnableRejection(ctx context.Context, q *gendb.Queries, pgID pgtype.UUID) error {
	row, err := q.GetStaffMemberByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		return fmt.Errorf("get staff member: %w", err)
	}
	if row.DeletedAt.Valid {
		return ErrAlreadyDeleted
	}
	if row.ResetRequiredBeforeEnable {
		return ErrResetRequiredToEnable
	}
	return fmt.Errorf("enable staff member: %w", pgx.ErrNoRows)
}

func ensureNotLastActiveAdmin(ctx context.Context, q *gendb.Queries, current StaffMember) error {
	if !current.IsActive || !current.HasRole(RoleAdministrator) {
		return nil
	}
	count, err := q.CountActiveAdministrators(ctx)
	if err != nil {
		return fmt.Errorf("count active administrators: %w", err)
	}
	if count <= 1 {
		return ErrLastActiveAdmin
	}
	return nil
}

func hydrateRows(ctx context.Context, q *gendb.Queries, rows []gendb.ListStaffMembersRow) ([]StaffMember, error) {
	items := make([]StaffMember, 0, len(rows))
	if len(rows) == 0 {
		return items, nil
	}

	ids := make([]pgtype.UUID, len(rows))
	for i, row := range rows {
		ids[i] = row.ID
	}

	roleRows, err := q.ListRolesByStaffMemberIDs(ctx, ids)
	if err != nil {
		return nil, fmt.Errorf("list roles for staff members: %w", err)
	}

	rolesByStaff := make(map[string][]string, len(rows))
	for _, rr := range roleRows {
		key := rr.StaffMemberID.String()
		rolesByStaff[key] = append(rolesByStaff[key], rr.Name)
	}

	for _, row := range rows {
		roles := rolesByStaff[row.ID.String()]
		if roles == nil {
			roles = []string{}
		}
		items = append(items, staffMemberFromRow(staffRow(row), roles))
	}
	return items, nil
}

func hydrateFromRow(ctx context.Context, q *gendb.Queries, row staffRow) (StaffMember, error) {
	roleRows, err := q.ListRolesByStaffMemberID(ctx, row.ID)
	if err != nil {
		return StaffMember{}, fmt.Errorf("list roles for staff member: %w", err)
	}

	roles := make([]string, 0, len(roleRows))
	for _, rr := range roleRows {
		roles = append(roles, rr.Name)
	}

	return staffMemberFromRow(row, roles), nil
}

func staffMemberFromRow(row staffRow, roles []string) StaffMember {
	var passwordHash *string
	if row.PasswordHash.Valid {
		h := row.PasswordHash.String
		passwordHash = &h
	}

	return StaffMember{
		ID:                        row.ID.String(),
		Email:                     row.Email,
		DisplayName:               row.DisplayName,
		PasswordHash:              passwordHash,
		IsActive:                  row.IsActive,
		DeletedAt:                 platformdb.FromPgTimestamptz(row.DeletedAt),
		LastLoginAt:               platformdb.FromPgTimestamptz(row.LastLoginAt),
		MustChangePassword:        row.MustChangePassword,
		TempPasswordExpiresAt:     platformdb.FromPgTimestamptz(row.TempPasswordExpiresAt),
		ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
		SessionVersion:            int(row.SessionVersion),
		Roles:                     roles,
		CreatedAt:                 row.CreatedAt.Time,
		UpdatedAt:                 row.UpdatedAt.Time,
	}
}

func replaceRoles(ctx context.Context, q *gendb.Queries, staffID pgtype.UUID, roles []string) error {
	if err := q.ClearStaffMemberRoles(ctx, staffID); err != nil {
		return fmt.Errorf("clear staff member roles: %w", err)
	}
	for _, roleName := range roles {
		role, err := q.GetRoleByName(ctx, roleName)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ValidationError{Detail: fmt.Sprintf("Unknown role %q.", roleName)}
			}
			return fmt.Errorf("get role %q: %w", roleName, err)
		}
		if err := q.AssignStaffMemberRole(ctx, gendb.AssignStaffMemberRoleParams{
			StaffMemberID: staffID,
			RoleID:        role.ID,
		}); err != nil {
			return fmt.Errorf("assign role %q: %w", roleName, err)
		}
	}
	return nil
}

func optionalStringPtr(s string) *string {
	trimmed := strings.TrimSpace(s)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
