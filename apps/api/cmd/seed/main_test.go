package main

import (
	"context"
	"os"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/staff"
	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/db/dbtest"
)

func mapGetenv(values map[string]string) func(string) string {
	return func(key string) string {
		return values[key]
	}
}

func TestParseConfig_DefaultsFromEnv(t *testing.T) {
	cfg, err := parseConfig(nil, mapGetenv(map[string]string{
		"DATABASE_URL":        "postgres://localhost/gov",
		"SEED_STAFF_EMAIL":    "  ADMIN@Gov.local  ",
		"SEED_STAFF_PASSWORD": "secret",
	}))
	require.NoError(t, err)
	assert.Equal(t, seedConfig{
		databaseURL: "postgres://localhost/gov",
		email:       "admin@gov.local",
		password:    "secret",
		displayName: "Portal Administrator",
		role:        "administrator",
	}, cfg)
}

func TestParseConfig_FlagsOverrideEnvAndNormalize(t *testing.T) {
	cfg, err := parseConfig([]string{
		"-database-url", "postgres://override/gov",
		"-email", "  Operator@Gov.local ",
		"-password", "override-pass",
		"-display-name", "  Ada Lovelace  ",
		"-role", "  OPERATOR ",
	}, mapGetenv(map[string]string{
		"DATABASE_URL":            "postgres://env/gov",
		"SEED_STAFF_EMAIL":        "env@gov.local",
		"SEED_STAFF_PASSWORD":     "env-pass",
		"SEED_STAFF_DISPLAY_NAME": "Env Admin",
		"SEED_STAFF_ROLE":         "editor",
	}))
	require.NoError(t, err)
	assert.Equal(t, seedConfig{
		databaseURL: "postgres://override/gov",
		email:       "operator@gov.local",
		password:    "override-pass",
		displayName: "Ada Lovelace",
		role:        "operator",
	}, cfg)
}

func TestParseConfig_UnknownFlagError(t *testing.T) {
	_, err := parseConfig([]string{"-unknown-flag"}, mapGetenv(nil))
	require.Error(t, err)
}

func TestValidate(t *testing.T) {
	valid := seedConfig{
		databaseURL: "postgres://localhost/gov",
		email:       "admin@gov.local",
		password:    "secret",
		displayName: "Portal Administrator",
		role:        "administrator",
	}
	assert.NoError(t, validate(valid))

	cases := []struct {
		name   string
		mutate func(*seedConfig)
		errMsg string
	}{
		{name: "missing database url", mutate: func(c *seedConfig) { c.databaseURL = "" }, errMsg: "DATABASE_URL is required"},
		{name: "missing email", mutate: func(c *seedConfig) { c.email = "" }, errMsg: "SEED_STAFF_EMAIL"},
		{name: "missing password", mutate: func(c *seedConfig) { c.password = "" }, errMsg: "SEED_STAFF_PASSWORD"},
		{name: "empty display name", mutate: func(c *seedConfig) { c.displayName = "" }, errMsg: "display name must not be empty"},
		{name: "empty role", mutate: func(c *seedConfig) { c.role = "" }, errMsg: "role must not be empty"},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			cfg := valid
			tc.mutate(&cfg)
			err := validate(cfg)
			require.Error(t, err)
			assert.Contains(t, err.Error(), tc.errMsg)
		})
	}
}

func TestSeedStaff_CreatesAndIsIdempotent(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()

	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := staff.NewRepository(tx)
	cfg := seedConfig{
		databaseURL: os.Getenv("DATABASE_URL"),
		email:       "cli-seed-test@gov.local",
		password:    "SeedPassword123!",
		displayName: "Seed CLI Admin",
		role:        "administrator",
	}

	created, err := seedStaff(ctx, repo, cfg)
	require.NoError(t, err)
	assert.Equal(t, cfg.email, created.Email)
	assert.Equal(t, cfg.displayName, created.DisplayName)
	assert.Equal(t, []string{"administrator"}, created.Roles)

	rerun, err := seedStaff(ctx, repo, cfg)
	require.NoError(t, err)
	assert.Equal(t, created.ID, rerun.ID)
	assert.Equal(t, created.Roles, rerun.Roles)

	fetched, err := repo.GetByEmail(ctx, cfg.email)
	require.NoError(t, err)
	require.NotNil(t, fetched.PasswordHash)

	ok, err := platformauth.NewArgon2idHasher().Verify(cfg.password, *fetched.PasswordHash)
	require.NoError(t, err)
	assert.True(t, ok)
}
