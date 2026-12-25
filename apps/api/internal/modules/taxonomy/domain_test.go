package taxonomy

import (
	"testing"
	"time"
)

func TestNormalizeSlug(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"  Pemerintahan & Hukum ", "pemerintahan-hukum"},
		{"berita_daerah--baru", "berita-daerah-baru"},
		{"!!!", ""},
	}
	for _, tc := range cases {
		if got := NormalizeSlug(tc.in); got != tc.want {
			t.Errorf("NormalizeSlug(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestIsValidContentType(t *testing.T) {
	if !IsValidContentType(ContentTypeArticle) || !IsValidContentType(ContentTypeEvent) {
		t.Fatal("expected article and event to be valid")
	}
	if IsValidContentType("video") {
		t.Fatal("expected video to be invalid")
	}
}

func TestCategoryStatus(t *testing.T) {
	active := Category{}
	if active.Status() != StatusActive {
		t.Fatalf("got %q, want %q", active.Status(), StatusActive)
	}
	now := time.Now()
	archived := Category{ArchivedAt: &now}
	if archived.Status() != StatusArchived {
		t.Fatalf("got %q, want %q", archived.Status(), StatusArchived)
	}
}
