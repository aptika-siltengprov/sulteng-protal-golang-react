package staff

import (
	"slices"
	"testing"
	"time"
)

func TestNormalizeRoles(t *testing.T) {
	roles, err := NormalizeRoles([]string{" Editor ", "administrator", "editor"})
	if err != nil {
		t.Fatalf("NormalizeRoles: %v", err)
	}
	want := []string{RoleAdministrator, RoleEditor}
	if !slices.Equal(roles, want) {
		t.Fatalf("got %v, want %v", roles, want)
	}

	if _, err := NormalizeRoles(nil); err == nil {
		t.Fatal("expected error for empty roles")
	}
	if _, err := NormalizeRoles([]string{"superadmin"}); err == nil {
		t.Fatal("expected error for unknown role")
	}
}

func TestStaffMemberStatusAndHasRole(t *testing.T) {
	now := time.Now()
	if (StaffMember{IsActive: true}).Status() != StatusActive {
		t.Fatal("expected active")
	}
	if (StaffMember{IsActive: false}).Status() != StatusDisabled {
		t.Fatal("expected disabled")
	}
	if (StaffMember{IsActive: true, DeletedAt: &now}).Status() != StatusDeleted {
		t.Fatal("expected deleted")
	}
	if !(StaffMember{Roles: []string{RoleOperator}}).HasRole(RoleOperator) {
		t.Fatal("expected HasRole(operator)")
	}
}

func TestSanitizeAuditMetadata(t *testing.T) {
	got := sanitizeAuditMetadata(map[string]any{
		"email":         "a@b.com",
		"password":      "plain",
		"api_token":     "tok",
		"clientSecret":  "sec",
		"password_hash": "h",
		"nested": map[string]any{
			"role":       "editor",
			"temp_token": "x",
		},
	})
	if got["email"] != "a@b.com" {
		t.Fatalf("expected email preserved: %v", got)
	}
	for _, key := range []string{"password", "api_token", "clientSecret", "password_hash"} {
		if _, exists := got[key]; exists {
			t.Errorf("sensitive key %q was not stripped", key)
		}
	}
	nested, ok := got["nested"].(map[string]any)
	if !ok {
		t.Fatalf("expected nested map, got %T", got["nested"])
	}
	if _, exists := nested["temp_token"]; exists {
		t.Error("nested sensitive key temp_token was not stripped")
	}
	if nested["role"] != "editor" {
		t.Errorf("expected nested role preserved, got %v", nested["role"])
	}
}
