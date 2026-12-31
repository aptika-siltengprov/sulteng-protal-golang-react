package articles

import (
	"testing"
)

func TestNormalizeSlug(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"  Pengumuman Penting 2026!  ", "pengumuman-penting-2026"},
		{"berita_utama--sulteng", "berita-utama-sulteng"},
		{"***", ""},
	}
	for _, tc := range cases {
		if got := NormalizeSlug(tc.in); got != tc.want {
			t.Errorf("NormalizeSlug(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestValidateAssetURL(t *testing.T) {
	okURL := "https://example.com/images/cover.jpg"
	if err := validateAssetURL("coverImageUrl", &okURL); err != nil {
		t.Fatalf("expected valid url: %v", err)
	}
	httpURL := "http://example.com/cover.png"
	if err := validateAssetURL("coverImageUrl", &httpURL); err != nil {
		t.Fatalf("expected valid http url: %v", err)
	}
	badURL := "javascript:alert(1)"
	if err := validateAssetURL("coverImageUrl", &badURL); err == nil {
		t.Fatal("expected invalid url error")
	}
	if err := validateAssetURL("coverImageUrl", nil); err != nil {
		t.Fatalf("nil url should be allowed: %v", err)
	}
}

func TestIsValidStatus(t *testing.T) {
	if !IsValidStatus(StatusDraft) || !IsValidStatus(StatusPublished) {
		t.Fatal("expected draft and published to be valid statuses")
	}
	if IsValidStatus("cancelled") || IsValidStatus("archived") || IsValidStatus("") {
		t.Fatal("expected cancelled, archived, and empty string to be invalid statuses")
	}
}
