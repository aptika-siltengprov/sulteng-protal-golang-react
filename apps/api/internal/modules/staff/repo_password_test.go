package staff_test

import (
	"context"
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
)

func TestRepository_ResetPasswordAfterRestoreAuditAndSessionRevocation(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	hasher := platformauth.NewArgon2idHasher()
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       "repo-reset-admin@gov.local",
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
		Email:                 "repo-reset-target@gov.local",
		Roles:                 []string{staff.RoleOperator},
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
