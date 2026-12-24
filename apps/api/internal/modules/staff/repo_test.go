package staff_test

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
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

	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Active",
		Email:       "GRACE.HOPPER@MUSEUM.ORG",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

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

	restored, err := repo.Restore(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.Equal(t, staff.StatusDisabled, restored.Status())
	assert.Nil(t, restored.DeletedAt)
	assert.False(t, restored.IsActive)
	assert.True(t, restored.ResetRequiredBeforeEnable)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, restored.Roles)

	_, err = repo.Enable(ctx, admin.ID, created.ID)
	assert.ErrorIs(t, err, staff.ErrResetRequiredToEnable)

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

	newName := "Updated Name"
	nameUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID:     admin.ID,
		ID:          member.ID,
		DisplayName: &newName,
	})
	require.NoError(t, err)
	assert.Equal(t, "Updated Name", nameUpdated.DisplayName)
	assert.Equal(t, initialVersion, nameUpdated.SessionVersion)

	newEmail := "new-upd@museum.org"
	emailUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Email:   &newEmail,
	})
	require.NoError(t, err)
	assert.Equal(t, "new-upd@museum.org", emailUpdated.Email)
	assert.Equal(t, initialVersion+1, emailUpdated.SessionVersion)

	roleUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Roles:   []string{staff.RoleCurator, staff.RoleEditor},
	})
	require.NoError(t, err)
	assert.Equal(t, []string{staff.RoleCurator, staff.RoleEditor}, roleUpdated.Roles)
	assert.Equal(t, initialVersion+2, roleUpdated.SessionVersion)

	auditEntry, err := repo.RecordAudit(ctx, staff.AuditEntry{
		ActorID:             &admin.ID,
		TargetStaffMemberID: member.ID,
		Action:              staff.AuditActionPasswordReset,
		Metadata: map[string]any{
			"reason":       "expired",
			"password":     "should-be-stripped",
			"passwordHash": "should-be-stripped",
			"secret":       "should-be-stripped",
			"nested": map[string]any{
				"kept":         "ok",
				"sessionToken": "should-be-stripped",
				"deep": map[string]any{
					"apiSecret": "should-be-stripped",
					"note":      "still-here",
				},
			},
			"items": []any{
				map[string]any{
					"label":    "item-1",
					"hashData": "should-be-stripped",
				},
				"plain",
			},
		},
	})
	require.NoError(t, err)
	assert.Equal(t, staff.AuditActionPasswordReset, auditEntry.Action)
	assert.Equal(t, "expired", auditEntry.Metadata["reason"])
	assert.NotContains(t, auditEntry.Metadata, "password")
	assert.NotContains(t, auditEntry.Metadata, "passwordHash")
	assert.NotContains(t, auditEntry.Metadata, "secret")
	nested, ok := auditEntry.Metadata["nested"].(map[string]any)
	require.True(t, ok)
	assert.Equal(t, "ok", nested["kept"])
	assert.NotContains(t, nested, "sessionToken")
	deep, ok := nested["deep"].(map[string]any)
	require.True(t, ok)
	assert.Equal(t, "still-here", deep["note"])
	assert.NotContains(t, deep, "apiSecret")
	items, ok := auditEntry.Metadata["items"].([]any)
	require.True(t, ok)
	require.Len(t, items, 2)
	item0, ok := items[0].(map[string]any)
	require.True(t, ok)
	assert.Equal(t, "item-1", item0["label"])
	assert.NotContains(t, item0, "hashData")
	assert.Equal(t, "plain", items[1])
}

func TestRepository_NoOpMutationsSkipAuditAndSessionBump(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       "repo-admin-noop@museum.org",
		DisplayName: "Admin NoOp",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	member, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "NoOp User",
		Email:              "noop@museum.org",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)

	enabledAgain, err := repo.Enable(ctx, admin.ID, member.ID)
	require.NoError(t, err)
	assert.Equal(t, member.SessionVersion, enabledAgain.SessionVersion)
	audits, err := repo.ListAuditByTarget(ctx, member.ID)
	require.NoError(t, err)
	assert.Len(t, audits, 1)

	sameName := "  NoOp User  "
	sameEmail := "NOOP@MUSEUM.ORG"
	updatedAgain, err := repo.Update(ctx, staff.UpdateInput{
		ActorID:     admin.ID,
		ID:          member.ID,
		DisplayName: &sameName,
		Email:       &sameEmail,
		Roles:       []string{staff.RoleEditor},
	})
	require.NoError(t, err)
	assert.Equal(t, member.SessionVersion, updatedAgain.SessionVersion)
	audits, err = repo.ListAuditByTarget(ctx, member.ID)
	require.NoError(t, err)
	assert.Len(t, audits, 1)

	disabled, err := repo.Disable(ctx, admin.ID, member.ID)
	require.NoError(t, err)
	assert.Equal(t, member.SessionVersion+1, disabled.SessionVersion)
	audits, err = repo.ListAuditByTarget(ctx, member.ID)
	require.NoError(t, err)
	assert.Len(t, audits, 2)

	disabledAgain, err := repo.Disable(ctx, admin.ID, member.ID)
	require.NoError(t, err)
	assert.Equal(t, disabled.SessionVersion, disabledAgain.SessionVersion)
	audits, err = repo.ListAuditByTarget(ctx, member.ID)
	require.NoError(t, err)
	assert.Len(t, audits, 2)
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

	usersPage, err := repo.List(ctx, staff.ListFilter{Search: tag})
	require.NoError(t, err)
	assert.Equal(t, int64(3), usersPage.TotalItems)
	assert.Equal(t, 1, usersPage.Page)
	assert.Equal(t, 10, usersPage.PageSize)

	deletedPage, err := repo.List(ctx, staff.ListFilter{Search: tag, Status: staff.StatusDeleted})
	require.NoError(t, err)
	require.Equal(t, int64(1), deletedPage.TotalItems)
	assert.Equal(t, deletedCurator.ID, deletedPage.Items[0].ID)

	curatorActive, err := repo.List(ctx, staff.ListFilter{
		Search: tag,
		Role:   staff.RoleCurator,
		Status: staff.StatusActive,
	})
	require.NoError(t, err)
	require.Equal(t, int64(1), curatorActive.TotalItems)
	assert.Equal(t, activeCurator.ID, curatorActive.Items[0].ID)

	percentUser, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "100% Real " + tag,
		Email:              tag + "-pct_literal@museum.org",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)

	byPercent, err := repo.List(ctx, staff.ListFilter{Search: "100% Real " + tag})
	require.NoError(t, err)
	require.Equal(t, int64(1), byPercent.TotalItems)
	assert.Equal(t, percentUser.ID, byPercent.Items[0].ID)

	byUnderscore, err := repo.List(ctx, staff.ListFilter{Search: tag + "-pct_literal"})
	require.NoError(t, err)
	require.Equal(t, int64(1), byUnderscore.TotalItems)
	assert.Equal(t, percentUser.ID, byUnderscore.Items[0].ID)

	noWildcardMatch, err := repo.List(ctx, staff.ListFilter{Search: tag + "-pctXliteral"})
	require.NoError(t, err)
	assert.Equal(t, int64(0), noWildcardMatch.TotalItems)
}

func TestRepository_ConcurrentLastActiveAdminProtection(t *testing.T) {
	runPair := func(t *testing.T, op1, op2 func(repo *staff.Repository, a1, a2 staff.StaffMember) error) {
		t.Helper()
		pool := dbtest.OpenPool(t)
		ctx := context.Background()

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

		var wg sync.WaitGroup
		errs := make(chan error, 2)
		wg.Add(2)
		go func() {
			defer wg.Done()
			errs <- op1(repo, a1, a2)
		}()
		go func() {
			defer wg.Done()
			errs <- op2(repo, a1, a2)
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
		assert.Equal(t, 1, successes, "expected exactly one concurrent operation to succeed")
		assert.Equal(t, 1, lastAdminErrs, "expected exactly one concurrent operation to be rejected")
	}

	t.Run("disable_vs_disable", func(t *testing.T) {
		runPair(t,
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.Disable(context.Background(), a1.ID, a2.ID)
				return err
			},
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.Disable(context.Background(), a2.ID, a1.ID)
				return err
			},
		)
	})

	t.Run("soft_delete_vs_demote", func(t *testing.T) {
		runPair(t,
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.SoftDelete(context.Background(), a1.ID, a2.ID)
				return err
			},
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.Update(context.Background(), staff.UpdateInput{
					ActorID: a2.ID,
					ID:      a1.ID,
					Roles:   []string{staff.RoleCurator},
				})
				return err
			},
		)
	})

	t.Run("soft_delete_vs_disable", func(t *testing.T) {
		runPair(t,
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.SoftDelete(context.Background(), a1.ID, a2.ID)
				return err
			},
			func(repo *staff.Repository, a1, a2 staff.StaffMember) error {
				_, err := repo.Disable(context.Background(), a2.ID, a1.ID)
				return err
			},
		)
	})
}

func TestRepository_ResetPasswordAfterRestoreAuditAndSessionRevocation(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	hasher := platformauth.NewArgon2idHasher()
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       "repo-reset-admin@museum.org",
		DisplayName: "Admin Actor",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	initialHash, err := hasher.Hash("InitialPass1")
	require.NoError(t, err)
	expires := time.Now().UTC().Add(24 * time.Hour)
	target, err := repo.Create(ctx, staff.CreateInput{
		ActorID:               admin.ID,
		DisplayName:           "Returned Staff",
		Email:                 "repo-reset-target@museum.org",
		Roles:                 []string{staff.RoleCurator},
		PasswordHash:          &initialHash,
		MustChangePassword:    true,
		TempPasswordExpiresAt: &expires,
	})
	require.NoError(t, err)

	resetHash, err := hasher.Hash("TempResetPass1")
	require.NoError(t, err)
	_, err = repo.ResetPassword(ctx, admin.ID, admin.ID, resetHash, expires)
	assert.ErrorIs(t, err, staff.ErrSelfPasswordReset)

	deleted, err := repo.SoftDelete(ctx, admin.ID, target.ID)
	require.NoError(t, err)
	_, err = repo.ResetPassword(ctx, admin.ID, target.ID, resetHash, expires)
	assert.ErrorIs(t, err, staff.ErrAlreadyDeleted)

	restored, err := repo.Restore(ctx, admin.ID, deleted.ID)
	require.NoError(t, err)
	assert.False(t, restored.IsActive)
	assert.True(t, restored.ResetRequiredBeforeEnable)

	_, err = repo.Enable(ctx, admin.ID, restored.ID)
	assert.ErrorIs(t, err, staff.ErrResetRequiredToEnable)

	resetExpires := time.Now().UTC().Add(24 * time.Hour).Truncate(time.Second)
	afterReset, err := repo.ResetPassword(ctx, admin.ID, restored.ID, resetHash, resetExpires)
	require.NoError(t, err)
	assert.False(t, afterReset.IsActive)
	assert.Equal(t, staff.StatusDisabled, afterReset.Status())
	assert.False(t, afterReset.ResetRequiredBeforeEnable)
	assert.True(t, afterReset.MustChangePassword)
	require.NotNil(t, afterReset.TempPasswordExpiresAt)
	assert.Equal(t, restored.SessionVersion+1, afterReset.SessionVersion)

	enabled, err := repo.Enable(ctx, admin.ID, afterReset.ID)
	require.NoError(t, err)
	assert.True(t, enabled.IsActive)
	assert.Equal(t, afterReset.SessionVersion, enabled.SessionVersion)

	audits, err := repo.ListAuditByTarget(ctx, target.ID)
	require.NoError(t, err)
	var found *staff.AuditEntry
	for i := range audits {
		if audits[i].Action == staff.AuditActionPasswordReset {
			found = &audits[i]
			break
		}
	}
	require.NotNil(t, found)
	require.NotNil(t, found.ActorID)
	assert.Equal(t, admin.ID, *found.ActorID)
	assert.Equal(t, target.ID, found.TargetStaffMemberID)
	assert.Equal(t, true, found.Metadata["sessionRevoked"])
	assert.Equal(t, true, found.Metadata["clearedResetRequirement"])
	rawMeta, err := json.Marshal(found.Metadata)
	require.NoError(t, err)
	assert.NotContains(t, string(rawMeta), "TempResetPass1")
	assert.NotContains(t, string(rawMeta), resetHash)
	for k := range found.Metadata {
		lower := strings.ToLower(k)
		if lower == "temppasswordexpiresat" {
			continue
		}
		assert.NotContains(t, lower, "password")
		assert.NotContains(t, lower, "hash")
		assert.NotContains(t, lower, "secret")
	}
}

func waitForBlockedBackend(t *testing.T, pool *pgxpool.Pool, blockerPID int32) {
	t.Helper()
	deadline := time.Now().Add(5 * time.Second)
	for time.Now().Before(deadline) {
		var blocked bool
		err := pool.QueryRow(context.Background(), `
			SELECT EXISTS (
				SELECT 1
				FROM pg_stat_activity
				WHERE $1 = ANY(pg_blocking_pids(pid))
			)
		`, blockerPID).Scan(&blocked)
		require.NoError(t, err)
		if blocked {
			return
		}
		time.Sleep(5 * time.Millisecond)
	}
	t.Fatalf("timed out waiting for a backend to block on pid %d", blockerPID)
}

func setupConcurrentStaffFixture(t *testing.T, prefix string) (*pgxpool.Pool, *staff.Repository, staff.StaffMember, staff.StaffMember) {
	t.Helper()
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	repo := staff.NewRepository(pool)
	tag := fmt.Sprintf("%s-%d", prefix, time.Now().UnixNano())

	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       tag + "-admin@museum.org",
		DisplayName: "Admin " + tag,
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	target, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Target " + tag,
		Email:              tag + "-target@museum.org",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: false,
	})
	require.NoError(t, err)

	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM staff_audit_logs WHERE actor_id = $1 OR target_staff_member_id = $1 OR actor_id = $2 OR target_staff_member_id = $2", admin.ID, target.ID)
		_, _ = pool.Exec(context.Background(), "DELETE FROM staff_members WHERE id IN ($1, $2)", target.ID, admin.ID)
	})

	return pool, repo, admin, target
}

func TestRepository_EnableRejectedAfterConcurrentDeleteAndRestore(t *testing.T) {
	t.Run("delete_and_restore", func(t *testing.T) {
		pool, repo, admin, target := setupConcurrentStaffFixture(t, "enable-del-restore")
		ctx := context.Background()

		_, err := repo.Disable(ctx, admin.ID, target.ID)
		require.NoError(t, err)

		tx, err := pool.Begin(ctx)
		require.NoError(t, err)
		defer func() { _ = tx.Rollback(ctx) }()

		var blockerPID int32
		require.NoError(t, tx.QueryRow(ctx, "SELECT pg_backend_pid()").Scan(&blockerPID))

		_, err = tx.Exec(ctx, `
			UPDATE staff_members
			SET is_active = FALSE, deleted_at = NOW(), reset_required_before_enable = TRUE, session_version = session_version + 1, updated_at = NOW()
			WHERE id = $1
		`, target.ID)
		require.NoError(t, err)
		_, err = tx.Exec(ctx, `
			UPDATE staff_members
			SET is_active = FALSE, deleted_at = NULL, reset_required_before_enable = TRUE, updated_at = NOW()
			WHERE id = $1
		`, target.ID)
		require.NoError(t, err)

		errCh := make(chan error, 1)
		go func() {
			_, enableErr := repo.Enable(context.Background(), admin.ID, target.ID)
			errCh <- enableErr
		}()

		waitForBlockedBackend(t, pool, blockerPID)
		require.NoError(t, tx.Commit(ctx))

		enableErr := <-errCh
		assert.ErrorIs(t, enableErr, staff.ErrResetRequiredToEnable)

		after, err := repo.GetByID(ctx, target.ID)
		require.NoError(t, err)
		assert.False(t, after.IsActive)
		assert.True(t, after.ResetRequiredBeforeEnable)
		assert.Nil(t, after.DeletedAt)
	})

	t.Run("soft_delete", func(t *testing.T) {
		pool, repo, admin, target := setupConcurrentStaffFixture(t, "enable-del")
		ctx := context.Background()

		_, err := repo.Disable(ctx, admin.ID, target.ID)
		require.NoError(t, err)

		tx, err := pool.Begin(ctx)
		require.NoError(t, err)
		defer func() { _ = tx.Rollback(ctx) }()

		var blockerPID int32
		require.NoError(t, tx.QueryRow(ctx, "SELECT pg_backend_pid()").Scan(&blockerPID))

		_, err = tx.Exec(ctx, `
			UPDATE staff_members
			SET is_active = FALSE, deleted_at = NOW(), reset_required_before_enable = TRUE, session_version = session_version + 1, updated_at = NOW()
			WHERE id = $1
		`, target.ID)
		require.NoError(t, err)

		errCh := make(chan error, 1)
		go func() {
			_, enableErr := repo.Enable(context.Background(), admin.ID, target.ID)
			errCh <- enableErr
		}()

		waitForBlockedBackend(t, pool, blockerPID)
		require.NoError(t, tx.Commit(ctx))

		enableErr := <-errCh
		assert.ErrorIs(t, enableErr, staff.ErrAlreadyDeleted)

		after, err := repo.GetByID(ctx, target.ID)
		require.NoError(t, err)
		assert.False(t, after.IsActive)
		assert.NotNil(t, after.DeletedAt)
	})
}

func TestRepository_UpdateConcurrentTransactions(t *testing.T) {
	t.Run("name_only_edit_preserves_concurrent_email_change", func(t *testing.T) {
		pool, repo, admin, target := setupConcurrentStaffFixture(t, "upd-email-race")
		ctx := context.Background()

		tx, err := pool.Begin(ctx)
		require.NoError(t, err)
		defer func() { _ = tx.Rollback(ctx) }()

		var blockerPID int32
		require.NoError(t, tx.QueryRow(ctx, "SELECT pg_backend_pid()").Scan(&blockerPID))

		newEmail := strings.Replace(target.Email, "-target@", "-changed@", 1)
		_, err = tx.Exec(ctx, `
			UPDATE staff_members
			SET email = $1, session_version = session_version + 1, updated_at = NOW()
			WHERE id = $2
		`, newEmail, target.ID)
		require.NoError(t, err)

		newName := "Renamed Concurrently"
		errCh := make(chan error, 1)
		go func() {
			_, updateErr := repo.Update(context.Background(), staff.UpdateInput{
				ActorID:     admin.ID,
				ID:          target.ID,
				DisplayName: &newName,
			})
			errCh <- updateErr
		}()

		waitForBlockedBackend(t, pool, blockerPID)
		require.NoError(t, tx.Commit(ctx))

		require.NoError(t, <-errCh)

		after, err := repo.GetByID(ctx, target.ID)
		require.NoError(t, err)
		assert.Equal(t, newName, after.DisplayName)
		assert.Equal(t, newEmail, after.Email)
		assert.Equal(t, target.SessionVersion+1, after.SessionVersion)
	})

	t.Run("name_only_edit_rejected_after_concurrent_soft_delete", func(t *testing.T) {
		pool, repo, admin, target := setupConcurrentStaffFixture(t, "upd-del-race")
		ctx := context.Background()

		tx, err := pool.Begin(ctx)
		require.NoError(t, err)
		defer func() { _ = tx.Rollback(ctx) }()

		var blockerPID int32
		require.NoError(t, tx.QueryRow(ctx, "SELECT pg_backend_pid()").Scan(&blockerPID))

		_, err = tx.Exec(ctx, `
			UPDATE staff_members
			SET is_active = FALSE, deleted_at = NOW(), reset_required_before_enable = TRUE, session_version = session_version + 1, updated_at = NOW()
			WHERE id = $1
		`, target.ID)
		require.NoError(t, err)

		newName := "Should Not Apply"
		errCh := make(chan error, 1)
		go func() {
			_, updateErr := repo.Update(context.Background(), staff.UpdateInput{
				ActorID:     admin.ID,
				ID:          target.ID,
				DisplayName: &newName,
			})
			errCh <- updateErr
		}()

		waitForBlockedBackend(t, pool, blockerPID)
		require.NoError(t, tx.Commit(ctx))

		updateErr := <-errCh
		assert.ErrorIs(t, updateErr, staff.ErrAlreadyDeleted)

		after, err := repo.GetByID(ctx, target.ID)
		require.NoError(t, err)
		assert.Equal(t, target.DisplayName, after.DisplayName)
		assert.NotNil(t, after.DeletedAt)

		audits, err := repo.ListAuditByTarget(ctx, target.ID)
		require.NoError(t, err)
		for _, a := range audits {
			assert.NotEqual(t, staff.AuditActionUpdated, a.Action)
		}
	})
}
