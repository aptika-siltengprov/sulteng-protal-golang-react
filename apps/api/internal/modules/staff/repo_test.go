package staff_test

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
)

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
		Email:       tag + "-admin@gov.local",
		DisplayName: "Admin " + tag,
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	target, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Target " + tag,
		Email:              tag + "-target@gov.local",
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
