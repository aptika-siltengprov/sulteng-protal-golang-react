package staff

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	gendb "museum-portal/api/internal/gen/db"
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
	return hydrateFromRow(ctx, r.queries, staffRow{
		ID:                        row.ID,
		Email:                     row.Email,
		DisplayName:               row.DisplayName,
		PasswordHash:              row.PasswordHash,
		IsActive:                  row.IsActive,
		DeletedAt:                 row.DeletedAt,
		LastLoginAt:               row.LastLoginAt,
		MustChangePassword:        row.MustChangePassword,
		TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
		ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
		SessionVersion:            row.SessionVersion,
		CreatedAt:                 row.CreatedAt,
		UpdatedAt:                 row.UpdatedAt,
	})
}

func (r *Repository) GetByID(ctx context.Context, id string) (StaffMember, error) {
	pgID, err := parseUUID(id)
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
	return hydrateFromRow(ctx, r.queries, staffRow{
		ID:                        row.ID,
		Email:                     row.Email,
		DisplayName:               row.DisplayName,
		PasswordHash:              row.PasswordHash,
		IsActive:                  row.IsActive,
		DeletedAt:                 row.DeletedAt,
		LastLoginAt:               row.LastLoginAt,
		MustChangePassword:        row.MustChangePassword,
		TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
		ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
		SessionVersion:            row.SessionVersion,
		CreatedAt:                 row.CreatedAt,
		UpdatedAt:                 row.UpdatedAt,
	})
}

func (r *Repository) UpdateLastLogin(ctx context.Context, id string, at time.Time) error {
	pgID, err := parseUUID(id)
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
	search := strings.TrimSpace(filter.Search)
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

	items := make([]StaffMember, 0, len(rows))
	for _, row := range rows {
		m, err := hydrateFromRow(ctx, r.queries, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		if err != nil {
			return ListResult{}, err
		}
		items = append(items, m)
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

		newID, err := newUUIDv4()
		if err != nil {
			return fmt.Errorf("generate staff member id: %w", err)
		}

		row, err := q.UpsertStaffMember(ctx, gendb.UpsertStaffMemberParams{
			ID:           newID,
			Email:        NormalizeEmail(input.Email),
			DisplayName:  input.DisplayName,
			PasswordHash: toPgText(input.PasswordHash),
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

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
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
		newID, err := newUUIDv4()
		if err != nil {
			return fmt.Errorf("generate staff member id: %w", err)
		}

		row, err := q.CreateStaffMember(ctx, gendb.CreateStaffMemberParams{
			ID:                        newID,
			Email:                     email,
			DisplayName:               displayName,
			PasswordHash:              toPgText(input.PasswordHash),
			IsActive:                  true,
			MustChangePassword:        input.MustChangePassword,
			TempPasswordExpiresAt:     toPgTimestamptz(input.TempPasswordExpiresAt),
			ResetRequiredBeforeEnable: input.ResetRequiredBeforeEnable,
		})
		if err != nil {
			if isUniqueViolation(err) {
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

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) Update(ctx context.Context, input UpdateInput) (StaffMember, error) {
	pgID, err := parseUUID(input.ID)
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

		currentRow, err := q.GetStaffMemberByID(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("get staff member: %w", err)
		}
		if currentRow.DeletedAt.Valid {
			return ErrAlreadyDeleted
		}

		current, err := hydrateFromRow(ctx, q, staffRow{
			ID:                        currentRow.ID,
			Email:                     currentRow.Email,
			DisplayName:               currentRow.DisplayName,
			PasswordHash:              currentRow.PasswordHash,
			IsActive:                  currentRow.IsActive,
			DeletedAt:                 currentRow.DeletedAt,
			LastLoginAt:               currentRow.LastLoginAt,
			MustChangePassword:        currentRow.MustChangePassword,
			TempPasswordExpiresAt:     currentRow.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: currentRow.ResetRequiredBeforeEnable,
			SessionVersion:            currentRow.SessionVersion,
			CreatedAt:                 currentRow.CreatedAt,
			UpdatedAt:                 currentRow.UpdatedAt,
		})
		if err != nil {
			return err
		}

		nextName := current.DisplayName
		if input.DisplayName != nil {
			nextName = strings.TrimSpace(*input.DisplayName)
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

		if rolesChanged && input.ActorID != "" && input.ActorID == current.ID {
			return ErrSelfRoleChange
		}
		if rolesChanged && current.IsActive && current.HasRole(RoleAdministrator) && !slices.Contains(nextRoles, RoleAdministrator) {
			count, err := q.CountActiveAdministrators(ctx)
			if err != nil {
				return fmt.Errorf("count active administrators: %w", err)
			}
			if count <= 1 {
				return ErrLastActiveAdmin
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
			if isUniqueViolation(err) {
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
		if nextName != current.DisplayName {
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

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        updatedRow.ID,
			Email:                     updatedRow.Email,
			DisplayName:               updatedRow.DisplayName,
			PasswordHash:              updatedRow.PasswordHash,
			IsActive:                  updatedRow.IsActive,
			DeletedAt:                 updatedRow.DeletedAt,
			LastLoginAt:               updatedRow.LastLoginAt,
			MustChangePassword:        updatedRow.MustChangePassword,
			TempPasswordExpiresAt:     updatedRow.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: updatedRow.ResetRequiredBeforeEnable,
			SessionVersion:            updatedRow.SessionVersion,
			CreatedAt:                 updatedRow.CreatedAt,
			UpdatedAt:                 updatedRow.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) Disable(ctx context.Context, actorID, id string) (StaffMember, error) {
	if actorID != "" && actorID == id {
		return StaffMember{}, ErrSelfDisable
	}
	pgID, err := parseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		if err := q.AcquireStaffAdminLock(ctx); err != nil {
			return fmt.Errorf("acquire admin lock: %w", err)
		}

		currentRow, err := q.GetStaffMemberByID(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("get staff member: %w", err)
		}
		if currentRow.DeletedAt.Valid {
			return ErrAlreadyDeleted
		}

		current, err := hydrateFromRow(ctx, q, staffRow{
			ID:                        currentRow.ID,
			Email:                     currentRow.Email,
			DisplayName:               currentRow.DisplayName,
			PasswordHash:              currentRow.PasswordHash,
			IsActive:                  currentRow.IsActive,
			DeletedAt:                 currentRow.DeletedAt,
			LastLoginAt:               currentRow.LastLoginAt,
			MustChangePassword:        currentRow.MustChangePassword,
			TempPasswordExpiresAt:     currentRow.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: currentRow.ResetRequiredBeforeEnable,
			SessionVersion:            currentRow.SessionVersion,
			CreatedAt:                 currentRow.CreatedAt,
			UpdatedAt:                 currentRow.UpdatedAt,
		})
		if err != nil {
			return err
		}

		if current.IsActive && current.HasRole(RoleAdministrator) {
			count, err := q.CountActiveAdministrators(ctx)
			if err != nil {
				return fmt.Errorf("count active administrators: %w", err)
			}
			if count <= 1 {
				return ErrLastActiveAdmin
			}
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

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) Enable(ctx context.Context, actorID, id string) (StaffMember, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		currentRow, err := q.GetStaffMemberByID(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("get staff member: %w", err)
		}
		if currentRow.DeletedAt.Valid {
			return ErrAlreadyDeleted
		}
		if currentRow.ResetRequiredBeforeEnable {
			return ErrResetRequiredToEnable
		}

		row, err := q.EnableStaffMember(ctx, pgID)
		if err != nil {
			return fmt.Errorf("enable staff member: %w", err)
		}

		if _, err := insertAuditTx(ctx, q, AuditEntry{
			ActorID:             optionalStringPtr(actorID),
			TargetStaffMemberID: id,
			Action:              AuditActionEnabled,
			Metadata:            map[string]any{},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) SoftDelete(ctx context.Context, actorID, id string) (StaffMember, error) {
	if actorID != "" && actorID == id {
		return StaffMember{}, ErrSelfDelete
	}
	pgID, err := parseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		if err := q.AcquireStaffAdminLock(ctx); err != nil {
			return fmt.Errorf("acquire admin lock: %w", err)
		}

		currentRow, err := q.GetStaffMemberByID(ctx, pgID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("get staff member: %w", err)
		}
		if currentRow.DeletedAt.Valid {
			return ErrAlreadyDeleted
		}

		current, err := hydrateFromRow(ctx, q, staffRow{
			ID:                        currentRow.ID,
			Email:                     currentRow.Email,
			DisplayName:               currentRow.DisplayName,
			PasswordHash:              currentRow.PasswordHash,
			IsActive:                  currentRow.IsActive,
			DeletedAt:                 currentRow.DeletedAt,
			LastLoginAt:               currentRow.LastLoginAt,
			MustChangePassword:        currentRow.MustChangePassword,
			TempPasswordExpiresAt:     currentRow.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: currentRow.ResetRequiredBeforeEnable,
			SessionVersion:            currentRow.SessionVersion,
			CreatedAt:                 currentRow.CreatedAt,
			UpdatedAt:                 currentRow.UpdatedAt,
		})
		if err != nil {
			return err
		}

		if current.IsActive && current.HasRole(RoleAdministrator) {
			count, err := q.CountActiveAdministrators(ctx)
			if err != nil {
				return fmt.Errorf("count active administrators: %w", err)
			}
			if count <= 1 {
				return ErrLastActiveAdmin
			}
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

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) Restore(ctx context.Context, actorID, id string) (StaffMember, error) {
	pgID, err := parseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}

	var member StaffMember
	err = r.withTx(ctx, func(q *gendb.Queries) error {
		currentRow, err := q.GetStaffMemberByID(ctx, pgID)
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
			TargetStaffMemberID: id,
			Action:              AuditActionRestored,
			Metadata:            map[string]any{"resetRequiredBeforeEnable": true},
		}); err != nil {
			return err
		}

		member, err = hydrateFromRow(ctx, q, staffRow{
			ID:                        row.ID,
			Email:                     row.Email,
			DisplayName:               row.DisplayName,
			PasswordHash:              row.PasswordHash,
			IsActive:                  row.IsActive,
			DeletedAt:                 row.DeletedAt,
			LastLoginAt:               row.LastLoginAt,
			MustChangePassword:        row.MustChangePassword,
			TempPasswordExpiresAt:     row.TempPasswordExpiresAt,
			ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
			SessionVersion:            row.SessionVersion,
			CreatedAt:                 row.CreatedAt,
			UpdatedAt:                 row.UpdatedAt,
		})
		return err
	})
	return member, err
}

func (r *Repository) RecordAudit(ctx context.Context, entry AuditEntry) (AuditEntry, error) {
	return insertAuditTx(ctx, r.queries, entry)
}

func (r *Repository) ListAuditByTarget(ctx context.Context, targetID string) ([]AuditEntry, error) {
	pgTarget, err := parseUUID(targetID)
	if err != nil {
		return nil, ErrNotFound
	}
	rows, err := r.queries.ListStaffAuditLogsByTarget(ctx, pgTarget)
	if err != nil {
		return nil, fmt.Errorf("list staff audit logs: %w", err)
	}
	out := make([]AuditEntry, 0, len(rows))
	for _, row := range rows {
		var actorID *string
		if row.ActorID.Valid {
			s := row.ActorID.String()
			actorID = &s
		}
		meta := map[string]any{}
		if len(row.Metadata) > 0 {
			if err := json.Unmarshal(row.Metadata, &meta); err != nil {
				return nil, fmt.Errorf("decode audit metadata: %w", err)
			}
		}
		out = append(out, AuditEntry{
			ID:                  row.ID.String(),
			ActorID:             actorID,
			TargetStaffMemberID: row.TargetStaffMemberID.String(),
			Action:              row.Action,
			Metadata:            meta,
			CreatedAt:           row.CreatedAt.Time,
		})
	}
	return out, nil
}

type staffRow struct {
	ID                        pgtype.UUID
	Email                     string
	DisplayName               string
	PasswordHash              pgtype.Text
	IsActive                  bool
	DeletedAt                 pgtype.Timestamptz
	LastLoginAt               pgtype.Timestamptz
	MustChangePassword        bool
	TempPasswordExpiresAt     pgtype.Timestamptz
	ResetRequiredBeforeEnable bool
	SessionVersion            int32
	CreatedAt                 pgtype.Timestamptz
	UpdatedAt                 pgtype.Timestamptz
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
		DeletedAt:                 fromPgTimestamptz(row.DeletedAt),
		LastLoginAt:               fromPgTimestamptz(row.LastLoginAt),
		MustChangePassword:        row.MustChangePassword,
		TempPasswordExpiresAt:     fromPgTimestamptz(row.TempPasswordExpiresAt),
		ResetRequiredBeforeEnable: row.ResetRequiredBeforeEnable,
		SessionVersion:            int(row.SessionVersion),
		Roles:                     roles,
		CreatedAt:                 row.CreatedAt.Time,
		UpdatedAt:                 row.UpdatedAt.Time,
	}, nil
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

func insertAuditTx(ctx context.Context, q *gendb.Queries, entry AuditEntry) (AuditEntry, error) {
	id, err := newUUIDv4()
	if err != nil {
		return AuditEntry{}, fmt.Errorf("generate audit log id: %w", err)
	}

	var pgActor pgtype.UUID
	if entry.ActorID != nil && strings.TrimSpace(*entry.ActorID) != "" {
		pgActor, err = parseUUID(*entry.ActorID)
		if err != nil {
			return AuditEntry{}, fmt.Errorf("parse audit actor id: %w", err)
		}
	}
	pgTarget, err := parseUUID(entry.TargetStaffMemberID)
	if err != nil {
		return AuditEntry{}, fmt.Errorf("parse audit target id: %w", err)
	}

	sanitized := sanitizeAuditMetadata(entry.Metadata)
	metaBytes, err := json.Marshal(sanitized)
	if err != nil {
		return AuditEntry{}, fmt.Errorf("encode audit metadata: %w", err)
	}

	row, err := q.InsertStaffAuditLog(ctx, gendb.InsertStaffAuditLogParams{
		ID:                  id,
		ActorID:             pgActor,
		TargetStaffMemberID: pgTarget,
		Action:              entry.Action,
		Metadata:            metaBytes,
	})
	if err != nil {
		return AuditEntry{}, fmt.Errorf("insert audit log: %w", err)
	}

	var outActor *string
	if row.ActorID.Valid {
		s := row.ActorID.String()
		outActor = &s
	}

	return AuditEntry{
		ID:                  row.ID.String(),
		ActorID:             outActor,
		TargetStaffMemberID: row.TargetStaffMemberID.String(),
		Action:              row.Action,
		Metadata:            sanitized,
		CreatedAt:           row.CreatedAt.Time,
	}, nil
}

func sanitizeAuditMetadata(meta map[string]any) map[string]any {
	out := make(map[string]any, len(meta))
	for k, v := range meta {
		lower := strings.ToLower(k)
		if strings.Contains(lower, "password") || strings.Contains(lower, "secret") || strings.Contains(lower, "token") || strings.Contains(lower, "hash") {
			continue
		}
		out[k] = v
	}
	return out
}

func isUniqueViolation(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23505"
}

func parseUUID(id string) (pgtype.UUID, error) {
	var pgID pgtype.UUID
	if err := pgID.Scan(id); err != nil {
		return pgtype.UUID{}, err
	}
	return pgID, nil
}

func toPgText(v *string) pgtype.Text {
	if v == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *v, Valid: true}
}

func toPgTimestamptz(v *time.Time) pgtype.Timestamptz {
	if v == nil {
		return pgtype.Timestamptz{}
	}
	return pgtype.Timestamptz{Time: v.UTC(), Valid: true}
}

func fromPgTimestamptz(v pgtype.Timestamptz) *time.Time {
	if !v.Valid {
		return nil
	}
	t := v.Time.UTC()
	return &t
}

func optionalStringPtr(s string) *string {
	trimmed := strings.TrimSpace(s)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}

func newUUIDv4() (pgtype.UUID, error) {
	var b [16]byte
	if _, err := rand.Read(b[:]); err != nil {
		return pgtype.UUID{}, err
	}
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return pgtype.UUID{Bytes: b, Valid: true}, nil
}
