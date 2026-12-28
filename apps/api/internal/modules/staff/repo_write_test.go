package staff_test

import (
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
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

	email := "seed-test-staff@gov.local"
	created, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:        "  SEED-TEST-STAFF@gov.local  ",
		DisplayName:  "Seed Test Operator",
		PasswordHash: &hash,
		IsActive:     true,
		RoleName:     "administrator",
	})
	require.NoError(t, err)
	assert.Equal(t, email, created.Email)
	assert.Equal(t, "Seed Test Operator", created.DisplayName)
	assert.Contains(t, created.Roles, "administrator")

	updated, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:        email,
		DisplayName:  "Seed Test Admin",
		PasswordHash: &hash,
		IsActive:     true,
		RoleName:     "operator",
	})
	require.NoError(t, err)
	assert.Equal(t, created.ID, updated.ID)
	assert.Equal(t, "Seed Test Admin", updated.DisplayName)
	assert.Equal(t, []string{"administrator", "operator"}, updated.Roles)

	fetched, err := repo.GetByEmail(ctx, "SEED-TEST-STAFF@GOV.LOCAL")
	require.NoError(t, err)
	assert.Equal(t, updated.ID, fetched.ID)
	require.NotNil(t, fetched.PasswordHash)

	ok, err := hasher.Verify("InitialPassword123!", *fetched.PasswordHash)
	require.NoError(t, err)
	assert.True(t, ok)

	for _, roleName := range []string{"administrator", "operator", "editor"} {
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
		Email:       "repo-admin-uniq@gov.local",
		DisplayName: "Admin Actor",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	created, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Grace Hopper",
		Email:              "  Grace.Hopper@Gov.local ",
		Roles:              []string{staff.RoleOperator, staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	assert.Equal(t, "grace.hopper@gov.local", created.Email)
	assert.True(t, created.IsActive)
	assert.Equal(t, staff.StatusActive, created.Status())
	assert.True(t, created.MustChangePassword)
	assert.Nil(t, created.PasswordHash)
	assert.Nil(t, created.LastLoginAt)
	assert.Equal(t, []string{staff.RoleEditor, staff.RoleOperator}, created.Roles)

	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Active",
		Email:       "GRACE.HOPPER@GOV.LOCAL",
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
		Email:       "grace.hopper@gov.local",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

	deleted, err := repo.SoftDelete(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.Equal(t, staff.StatusDeleted, deleted.Status())
	assert.NotNil(t, deleted.DeletedAt)
	assert.False(t, deleted.IsActive)
	assert.True(t, deleted.ResetRequiredBeforeEnable)
	assert.Equal(t, []string{staff.RoleEditor, staff.RoleOperator}, deleted.Roles)

	_, err = repo.Create(ctx, staff.CreateInput{
		ActorID:     admin.ID,
		DisplayName: "Duplicate Deleted",
		Email:       "Grace.Hopper@gov.local",
		Roles:       []string{staff.RoleEditor},
	})
	assert.ErrorIs(t, err, staff.ErrEmailTaken)

	restored, err := repo.Restore(ctx, admin.ID, created.ID)
	require.NoError(t, err)
	assert.Equal(t, staff.StatusDisabled, restored.Status())
	assert.Nil(t, restored.DeletedAt)
	assert.False(t, restored.IsActive)
	assert.True(t, restored.ResetRequiredBeforeEnable)
	assert.Equal(t, []string{staff.RoleEditor, staff.RoleOperator}, restored.Roles)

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
		Email:       "repo-admin-upd@gov.local",
		DisplayName: "Admin Updater",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	member, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Original Name",
		Email:              "orig-upd@gov.local",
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

	newEmail := "new-upd@gov.local"
	emailUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Email:   &newEmail,
	})
	require.NoError(t, err)
	assert.Equal(t, "new-upd@gov.local", emailUpdated.Email)
	assert.Equal(t, initialVersion+1, emailUpdated.SessionVersion)

	roleUpdated, err := repo.Update(ctx, staff.UpdateInput{
		ActorID: admin.ID,
		ID:      member.ID,
		Roles:   []string{staff.RoleOperator, staff.RoleEditor},
	})
	require.NoError(t, err)
	assert.Equal(t, []string{staff.RoleEditor, staff.RoleOperator}, roleUpdated.Roles)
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
		Email:       "repo-admin-noop@gov.local",
		DisplayName: "Admin NoOp",
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	member, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "NoOp User",
		Email:              "noop@gov.local",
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
	sameEmail := "NOOP@GOV.LOCAL"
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
