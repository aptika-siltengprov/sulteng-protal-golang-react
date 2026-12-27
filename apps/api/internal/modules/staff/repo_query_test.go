package staff_test

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	"gov-portal/api/internal/platform/db/dbtest"
)

func TestRepository_ListSearchFilterAndSeparateDeleted(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	tag := fmt.Sprintf("list-%d", time.Now().UnixNano())
	admin, err := repo.UpsertWithRole(ctx, staff.UpsertInput{
		Email:       tag + "-admin@gov.local",
		DisplayName: "Admin " + tag,
		IsActive:    true,
		RoleName:    staff.RoleAdministrator,
	})
	require.NoError(t, err)

	activeOperator, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Active Operator " + tag,
		Email:              tag + "-operator@gov.local",
		Roles:              []string{staff.RoleOperator},
		MustChangePassword: true,
	})
	require.NoError(t, err)

	disabledEditor, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Disabled Editor " + tag,
		Email:              tag + "-editor@gov.local",
		Roles:              []string{staff.RoleEditor},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	_, err = repo.Disable(ctx, admin.ID, disabledEditor.ID)
	require.NoError(t, err)

	deletedOperator, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "Deleted Operator " + tag,
		Email:              tag + "-deleted@gov.local",
		Roles:              []string{staff.RoleOperator},
		MustChangePassword: true,
	})
	require.NoError(t, err)
	_, err = repo.SoftDelete(ctx, admin.ID, deletedOperator.ID)
	require.NoError(t, err)

	usersPage, err := repo.List(ctx, staff.ListFilter{Search: tag})
	require.NoError(t, err)
	assert.Equal(t, int64(3), usersPage.TotalItems)
	assert.Equal(t, 1, usersPage.Page)
	assert.Equal(t, 10, usersPage.PageSize)

	deletedPage, err := repo.List(ctx, staff.ListFilter{Search: tag, Status: staff.StatusDeleted})
	require.NoError(t, err)
	require.Equal(t, int64(1), deletedPage.TotalItems)
	assert.Equal(t, deletedOperator.ID, deletedPage.Items[0].ID)

	operatorActive, err := repo.List(ctx, staff.ListFilter{
		Search: tag,
		Role:   staff.RoleOperator,
		Status: staff.StatusActive,
	})
	require.NoError(t, err)
	require.Equal(t, int64(1), operatorActive.TotalItems)
	assert.Equal(t, activeOperator.ID, operatorActive.Items[0].ID)

	percentUser, err := repo.Create(ctx, staff.CreateInput{
		ActorID:            admin.ID,
		DisplayName:        "100% Real " + tag,
		Email:              tag + "-pct_literal@gov.local",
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
