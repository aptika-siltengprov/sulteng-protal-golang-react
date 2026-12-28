package staff_test

import (
	"context"
	"fmt"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
)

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
			Email:       tag + "-a1@gov.local",
			DisplayName: "Admin 1",
			IsActive:    true,
			RoleName:    staff.RoleAdministrator,
		})
		require.NoError(t, err)
		admin1ID = a1.ID

		a2, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
			Email:       tag + "-a2@gov.local",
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
					Roles:   []string{staff.RoleOperator},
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
