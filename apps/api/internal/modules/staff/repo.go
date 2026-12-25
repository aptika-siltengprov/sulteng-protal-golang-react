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

func (r *Repository) GetByEmail(ctx context.Context, email string) (StaffMember, error) {
	row, err := r.queries.GetStaffMemberByEmail(ctx, NormalizeEmail(email))
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("get staff member by email: %w", err)
	}
	return hydrateFromRow(ctx, r.queries, staffRow(row))
}

func (r *Repository) GetByID(ctx context.Context, id string) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}
	row, err := r.queries.GetStaffMemberByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("get staff member by id: %w", err)
	}
	return hydrateFromRow(ctx, r.queries, staffRow(row))
}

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

func (r *Repository) List(ctx context.Context, filter ListFilter) (ListResult, error) {
	page := filter.Page
	if page < 1 {
		page = DefaultPage
	}
	pageSize := filter.PageSize
	if pageSize < 1 {
		pageSize = DefaultPageSize
	}
	if pageSize > MaxPageSize {
		pageSize = MaxPageSize
	}
	offset := int32((page - 1) * pageSize)
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	roleFilter := strings.ToLower(strings.TrimSpace(filter.Role))
	statusFilter := strings.ToLower(strings.TrimSpace(filter.Status))

	total, err := r.queries.CountStaffMembers(ctx, gendb.CountStaffMembersParams{
		StatusFilter: statusFilter,
		Search:       search,
		RoleFilter:   roleFilter,
	})
	if err != nil {
		return ListResult{}, fmt.Errorf("count staff members: %w", err)
	}

	rows, err := r.queries.ListStaffMembers(ctx, gendb.ListStaffMembersParams{
		StatusFilter: statusFilter,
		Search:       search,
		RoleFilter:   roleFilter,
		LimitCount:   int32(pageSize),
		OffsetCount:  offset,
	})
	if err != nil {
		return ListResult{}, fmt.Errorf("list staff members: %w", err)
	}

	items, err := hydrateRows(ctx, r.queries, rows)
	if err != nil {
		return ListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = int((total + int64(pageSize) - 1) / int64(pageSize))
	}

	return ListResult{
		Items:      items,
		Page:       page,
		PageSize:   pageSize,
		TotalItems: total,
		TotalPages: totalPages,
	}, nil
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
