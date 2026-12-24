package staff_test

import (
	"context"
	"fmt"
	"sync"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"museum-portal/api/internal/modules/staff"
	platformauth "museum-portal/api/internal/platform/auth"
	"museum-portal/api/internal/platform/db/dbtest"
)

func TestRepository_UpsertAndRetrieveCaseInsensitive(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	hasher := platformauth.NewArgon2idHasher()
	hash, err := hasher.Hash("InitialPassword123!")
	require.NoError(t, err)

	email := "seed-test-staff@museum.org"
	created, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:        "  SEED-TEST-STAFF@museum.org  ",
		DisplayName:  "Seed Test Curator",
		PasswordHash: &hash,
		IsActive:     true,
		RoleName:     "administrator",
	})
	require.NoError(t, err)
	assert.Equal(t, email, created.Email)
	assert.Equal(t, "Seed Test Curator", created.DisplayName)
	assert.Contains(t, created.Roles, "administrator")

	// Idempotent re-run preserves ID and keeps role assignment without error.
	updated, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:        email,
		DisplayName:  "Seed Test Admin",
		PasswordHash: &hash,
		IsActive:     true,
		RoleName:     "curator",
	})
	require.NoError(t, err)
	assert.Equal(t, created.ID, updated.ID)
	assert.Equal(t, "Seed Test Admin", updated.DisplayName)
	assert.Equal(t, []string{"administrator", "curator"}, updated.Roles)

	fetched, err := repo.GetByEmail(ctx, "SEED-TEST-STAFF@MUSEUM.ORG")
	require.NoError(t, err)
	assert.Equal(t, updated.ID, fetched.ID)
	require.NotNil(t, fetched.PasswordHash)

	ok, err := hasher.Verify("InitialPassword123!", *fetched.PasswordHash)
	require.NoError(t, err)
	assert.True(t, ok)

	// Canonical roles seeded by migration must all exist.
	for _, roleName := range []string{"administrator", "curator", "editor"} {
		var exists bool
		err := tx.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM roles WHERE name = $1)", roleName).Scan(&exists)
		require.NoError(t, err)
		assert.True(t, exists, "expected canonical role %q to be seeded", roleName)
	}
}

func TestRepository_CreateEmailUniquenessAcrossAllStates(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       "repo-admin-uniq@museum.org",
		DisplayName: "Admin Actor",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	created, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Grace Hopper",
		Email:              "  Grace.Hopper@Museum.org ",
		Roles:              []string{staff.RoleCurator, staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	assert.Equal(t, "grace.hopper@museum.org", created.Email)
	assert.True(t, created.IsActive)
	assert.Equal(t, staff.StatusActive, created.Status())
	assert.True(t, created.MustChangePassword)
	assert.Nil(t, created.PasswordHash)
	assert.Nil(t, created.LastLoginAt)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, created.Roles)

	// Duplicate email rejected when active.
	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Active",
		Email:       "GRACE.HOPPER@MUSEUM.ORG",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

	// Duplicate email rejected when disabled.
	disabled, err := repo.Disable(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.False(t, disabled.IsActive)
	assert.Equal(t, staff.StatusDisabled, disabled.Status())
	assert.Equal(t, created.SessionVersion+1, disabled.SessionVersion)

	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Disabled",
		Email:       "grace.hopper@museum.org",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

	// Duplicate email rejected when soft-deleted.
	deleted, err := repo.SoftDelete(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.Equal(t, staff.StatusDeleted, deleted.Status())
	assert.NotNil(t, deleted.DeletedAt)
	assert.False(t, deleted.IsActive)
	assert.True(t, deleted.ResetRequiredBeforeEnable)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, deleted.Roles)

	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Deleted",
		Email:       "Grace.Hopper@museum.org",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

	// Restore returns to disabled state with roles preserved and reset still required.
	restored, err := repo.Restore(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.Equal(t, staff.StatusDisabled, restored.Status())
	assert.Nil(t, restored.DeletedAt)
	assert.False(t, restored.IsActive)
	assert.True(t, restored.ResetRequiredBeforeEnable)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, restored.Roles)

	// Cannot enable restored staff member until fresh admin password reset.
	_, err = repo.Enable(ctx, admin.ID, created.ID)
	assert.ErrorIs(t, err, staff.ErrResetRequiredToEnable)

	// Audit entries exist for every mutation without any secret keys.
	audits, err := repo.ListAuditByTarget(ctx, created.ID)
	require.NoError(t, err)
	actions := make([]string, 0, len(audits))
	for _, a := range audits {
		actions = append(actions, a.Action)
		require.NotNil(t, a.ActorID)
		assert.Equal(t, admin.ID, *a.ActorID)
		assert.NotContains(t, a.Metadata, "password")
		assert.NotContains(t, a.Metadata, "password_hash")
		assert.NotContains(t, a.Metadata, "passwordHash")
	}
	assert.Contains(t, actions, staff.AuditActionCreated)
	assert.Contains(t, actions, staff.AuditActionDisabled)
	assert.Contains(t, actions, staff.AuditActionDeleted)
	assert.Contains(t, actions, staff.AuditActionRestored)
}

func TestRepository_UpdateSessionVersionAndAuditWithoutSecrets(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       "repo-admin-upd@museum.org",
		DisplayName: "Admin Updater",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	member, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Original Name",
		Email:              "orig-upd@museum.org",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	initialVersion := member.SessionVersion

	// Name-only change preserves session_version.
	newName := "Updated Name"
	nameUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID:     admin.ID,
		ID:          member.ID,
		DisplayName: &newName,
	})
	require.NoError(t, err)
	assert.Equal(t, "Updated Name", nameUpdated.DisplayName)
	assert.Equal(t, initialVersion, nameUpdated.SessionVersion)

	// Email change bumps session_version.
	newEmail := "new-upd@museum.org"
	emailUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Email:   &newEmail,
	})
	require.NoError(t, err)
	assert.Equal(t, "new-upd@museum.org", emailUpdated.Email)
	assert.Equal(t, initialVersion+1, emailUpdated.SessionVersion)

	// Role change bumps session_version.
	roleUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Roles:   []string{staff.RoleCurator, staff.RoleEditor},
	})
	require.NoError(t, err)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, roleUpdated.Roles)
	assert.Equal(t, initialVersion+2, roleUpdated.SessionVersion)

	// Audit helper strips any secret fields even if caller accidentally passes them.
	auditEntry, err := repo.RecordAudit(ctx, staff.AuditEntry{
		ActorID:             &admin.ID,
		TargetStaffMemberID: member.ID,
		Action:              staff.AuditActionPasswordReset,
		Metadata: map[string]any{
			"reason":       "expired",
			"password":     "should-be-stripped",
			"passwordHash": "should-be-stripped",
			"secret":       "should-be-stripped",
		},
	})
	require.NoError(t, err)
	assert.Equal(t, staff.AuditActionPasswordReset, auditEntry.Action)
	assert.Equal(t, "expired", auditEntry.Metadata["reason"])
	assert.NotContains(t, auditEntry.Metadata, "password")
	assert.NotContains(t, auditEntry.Metadata, "passwordHash")
	assert.NotContains(t, auditEntry.Metadata, "secret")
}

func TestRepository_ListSearchFilterAndSeparateDeleted(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	tag := fmt.Sprintf("list-%d", time.Now().UnixNano())
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       tag + "-admin@museum.org",
		DisplayName: "Admin " + tag,
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	activeCurator, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Active Curator " + tag,
		Email:              tag + "-curator@museum.org",
		Roles:              []string{staff.RoleCurator},
		MustChangePassword: true,
	})
	require.NoError(t, err)

	disabledEditor, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Disabled Editor " + tag,
		Email:              tag + "-editor@museum.org",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	_, err = repo.Disable(ctx, admin.ID, disabledEditor.ID)
	require.NoError(t, err)

	deletedCurator, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Deleted Curator " + tag,
		Email:              tag + "-deleted@museum.org",
		Roles:              []string{staff.RoleCurator},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	_, err = repo.SoftDelete(ctx, admin.ID, deletedCurator.ID)
	require.NoError(t, err)

	// Default list (Users tab) excludes deleted records.
	usersPage, err := repo.List(ctx, staff.ListFilter{Search: tag})
	require.NoError(t, err)
	assert.Equal(t, int64(3), usersPage.TotalItems)
	assert.Equal(t, 1, usersPage.Page)
	assert.Equal(t, 10, usersPage.PageSize)

	// Status=deleted only shows deleted records.
	deletedPage, err := repo.List(ctx, staff.ListFilter{Search: tag, Status: staff.StatusDeleted})
	require.NoError(t, err)
	require.Equal(t, int64(1), deletedPage.TotalItems)
	assert.Equal(t, deletedCurator.ID, deletedPage.Items[0].ID)

	// Role + status filter.
	curatorActive, err := repo.List(ctx, staff.ListFilter{
		Search: tag,
		Role:   staff.RoleCurator,
		Status: staff.StatusActive,
	})
	require.NoError(t, err)
	require.Equal(t, int64(1), curatorActive.TotalItems)
	assert.Equal(t, activeCurator.ID, curatorActive.Items[0].ID)
}

func TestRepository_ConcurrentLastActiveAdminProtection(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()

	// Ensure test isolates only the two admins we create by temporarily using a dedicated cleanup.
	tag := fmt.Sprintf("conc-%d", time.Now().UnixNano())
	repo := staff.NewRepository(pool)

	var prevActiveAdminIDs []string
	rows, err := pool.Query(ctx, `
		SELECT sm.id::text
		FROM staff_members sm
		INNER JOIN staff_member_roles smr ON smr.staff_member_id = sm.id
		INNER JOIN roles r ON r.id = smr.role_id
		WHERE r.name = 'administrator' AND sm.is_active = TRUE AND sm.deleted_at IS NULL
	`)
	require.NoError(t, err)
	for rows.Next() {
		var id string
		require.NoError(t, rows.Scan(&id))
		prevActiveAdminIDs = append(prevActiveAdminIDs, id)
	}
	rows.Close()

	// Temporarily deactivate existing active admins for the concurrency assertion, restore in cleanup.
	for _, id := range prevActiveAdminIDs {
		_, err := pool.Exec(ctx, "UPDATE staff_members SET is_active = FALSE WHERE id = $1", id)
		require.NoError(t, err)
	}
	var admin1ID, admin2ID string
	t.Cleanup(func() {
		if admin1ID != "" {
			_, _ = pool.Exec(ctx, "DELETE FROM staff_audit_logs WHERE actor_id = $1 OR target_staff_member_id = $1", admin1ID)
			_, _ = pool.Exec(ctx, "DELETE FROM staff_members WHERE id = $1", admin1ID)
		}
		if admin2ID != "" {
			_, _ = pool.Exec(ctx, "DELETE FROM staff_audit_logs WHERE actor_id = $1 OR target_staff_member_id = $1", admin2ID)
			_, _ = pool.Exec(ctx, "DELETE FROM staff_members WHERE id = $1", admin2ID)
		}
		for _, id := range prevActiveAdminIDs {
			_, _ = pool.Exec(ctx, "UPDATE staff_members SET is_active = TRUE WHERE id = $1", id)
		}
	})

	a1, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       tag + "-a1@museum.org",
		DisplayName: "Admin 1",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)
	admin1ID = a1.ID

	a2, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       tag + "-a2@museum.org",
		DisplayName: "Admin 2",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)
	admin2ID = a2.ID

	// Concurrently try to disable each other: exactly one must succeed and one must fail with ErrLastActiveAdmin.
	var wg sync.WaitGroup
	errs := make(chan error, 2)
	wg.Add(2)
	go func() {
		defer wg.Done()
		_, err := repo.Disable(ctx, a1.ID, a2.ID)
		errs <- err
	}()
	go func() {
		defer wg.Done()
		_, err := repo.Disable(ctx, a2.ID, a1.ID)
		errs <- err
	}()
	wg.Wait()
	close(errs)

	var successes, lastAdminErrs int
	for err := range errs {
		if err == nil {
			successes++
		} else if assert.ErrorIs(t, err, staff.ErrLastActiveAdmin) {
			lastAdminErrs++
		}
	}
	assert.Equal(t, 1, successes, "expected exactly one concurrent disable to succeed")
	assert.Equal(t, 1, lastAdminErrs, "expected exactly one concurrent disable to be rejected")
}
