package staff_test

import (
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
)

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
