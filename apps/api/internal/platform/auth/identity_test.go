package auth

import (
	"errors"
	"testing"
	"time"
)

func TestValidateSessionIdentity(t *testing.T) {
	now := time.Date(2026, 12, 25, 10, 0, 0, 0, time.UTC)
	future := now.Add(time.Minute)
	exact := now
	past := now.Add(-time.Minute)
	deletedAt := now.Add(-time.Hour)

	tests := []struct {
		name           string
		identity       StaffIdentity
		sessionVersion int
		wantErr        error
	}{
		{
			name:           "valid active session",
			identity:       StaffIdentity{ID: "u1", IsActive: true, SessionVersion: 2},
			sessionVersion: 2,
			wantErr:        nil,
		},
		{
			name:           "zero session version skips version check",
			identity:       StaffIdentity{ID: "u1", IsActive: true, SessionVersion: 0},
			sessionVersion: 99,
			wantErr:        nil,
		},
		{
			name:           "mismatched session version unauthorized",
			identity:       StaffIdentity{ID: "u1", IsActive: true, SessionVersion: 3},
			sessionVersion: 2,
			wantErr:        ErrUnauthorized,
		},
		{
			name:           "inactive user unauthorized",
			identity:       StaffIdentity{ID: "u1", IsActive: false, SessionVersion: 1},
			sessionVersion: 1,
			wantErr:        ErrUnauthorized,
		},
		{
			name:           "deleted user unauthorized",
			identity:       StaffIdentity{ID: "u1", IsActive: true, DeletedAt: &deletedAt, SessionVersion: 1},
			sessionVersion: 1,
			wantErr:        ErrUnauthorized,
		},
		{
			name: "must change password with unexpired temp password",
			identity: StaffIdentity{
				ID:                    "u1",
				IsActive:              true,
				SessionVersion:        1,
				MustChangePassword:    true,
				TempPasswordExpiresAt: &future,
			},
			sessionVersion: 1,
			wantErr:        ErrPasswordChangeRequired,
		},
		{
			name: "must change password expired at exact boundary",
			identity: StaffIdentity{
				ID:                    "u1",
				IsActive:              true,
				SessionVersion:        1,
				MustChangePassword:    true,
				TempPasswordExpiresAt: &exact,
			},
			sessionVersion: 1,
			wantErr:        ErrUnauthorized,
		},
		{
			name: "must change password expired in past",
			identity: StaffIdentity{
				ID:                    "u1",
				IsActive:              true,
				SessionVersion:        1,
				MustChangePassword:    true,
				TempPasswordExpiresAt: &past,
			},
			sessionVersion: 1,
			wantErr:        ErrUnauthorized,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := ValidateSessionIdentity(tc.identity, tc.sessionVersion, now)
			if !errors.Is(err, tc.wantErr) {
				t.Fatalf("got %v, want %v", err, tc.wantErr)
			}
		})
	}
}

func TestStaffIdentityHasRole(t *testing.T) {
	id := StaffIdentity{Roles: []string{"editor", "operator"}}
	if !id.HasRole("editor") {
		t.Fatal("expected HasRole(editor) to be true")
	}
	if id.HasRole("administrator") {
		t.Fatal("expected HasRole(administrator) to be false")
	}
}
