package config_test

import (
	"os"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/platform/config"
)

func TestLoad_SessionCookieSecure(t *testing.T) {
	t.Run("development defaults to false", func(t *testing.T) {
		t.Setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/db")
		t.Setenv("APP_ENV", "development")
		t.Setenv("SESSION_COOKIE_SECURE", "")
		require.NoError(t, os.Unsetenv("SESSION_COOKIE_SECURE"))

		cfg, err := config.Load()
		require.NoError(t, err)
		assert.False(t, cfg.SessionCookieSecure)
	})

	t.Run("production defaults to true when unset", func(t *testing.T) {
		t.Setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/db")
		t.Setenv("APP_ENV", "production")
		t.Setenv("SESSION_COOKIE_SECURE", "")
		require.NoError(t, os.Unsetenv("SESSION_COOKIE_SECURE"))

		cfg, err := config.Load()
		require.NoError(t, err)
		assert.True(t, cfg.SessionCookieSecure)
	})

	t.Run("production accepts explicit true", func(t *testing.T) {
		t.Setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/db")
		t.Setenv("APP_ENV", "production")
		t.Setenv("SESSION_COOKIE_SECURE", "true")

		cfg, err := config.Load()
		require.NoError(t, err)
		assert.True(t, cfg.SessionCookieSecure)
	})

	t.Run("production rejects explicit false", func(t *testing.T) {
		t.Setenv("DATABASE_URL", "postgres://user:pass@localhost:5432/db")
		t.Setenv("APP_ENV", "production")
		t.Setenv("SESSION_COOKIE_SECURE", "false")

		_, err := config.Load()
		require.Error(t, err)
		assert.Contains(t, err.Error(), "SESSION_COOKIE_SECURE")
	})
}
