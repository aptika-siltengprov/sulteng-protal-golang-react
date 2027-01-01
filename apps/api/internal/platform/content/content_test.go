package content

import (
	"slices"
	"testing"
)

func TestNormalizeSlug(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"  Hello World!  ", "hello-world"},
		{"foo_bar--baz", "foo-bar-baz"},
		{"a\u00a0b\tc", "a-b-c"},
		{"---", ""},
	}
	for _, tc := range cases {
		if got := NormalizeSlug(tc.in); got != tc.want {
			t.Errorf("NormalizeSlug(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestValidateAssetURL(t *testing.T) {
	cases := []struct {
		name    string
		url     string
		wantErr bool
	}{
		{"empty", "", false},
		{"upload path", "/uploads/2026/cover.png", false},
		{"https", "https://example.com/a.png", false},
		{"http", "http://example.com/a.png", false},
		{"bare uploads", "/uploads/", true},
		{"traversal", "/uploads/../etc/passwd", true},
		{"backslash", `/uploads/a\b.png`, true},
		{"javascript", "javascript:alert(1)", true},
		{"relative", "images/cover.png", true},
	}
	if err := ValidateAssetURL("coverImageUrl", nil); err != nil {
		t.Fatalf("nil should be valid, got %v", err)
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			u := tc.url
			err := ValidateAssetURL("coverImageUrl", &u)
			if (err != nil) != tc.wantErr {
				t.Errorf("ValidateAssetURL(%q) err = %v, wantErr %v", tc.url, err, tc.wantErr)
			}
		})
	}
}

func TestPagination(t *testing.T) {
	page, size := NormalizePagination(0, 0, 1, 20, 100)
	if page != 1 || size != 20 {
		t.Errorf("got (%d, %d), want (1, 20)", page, size)
	}
	page, size = NormalizePagination(3, 500, 1, 20, 100)
	if page != 3 || size != 100 {
		t.Errorf("got (%d, %d), want (3, 100)", page, size)
	}
	if got := CalcTotalPages(0, 20); got != 0 {
		t.Errorf("CalcTotalPages(0, 20) = %d, want 0", got)
	}
	if got := CalcTotalPages(21, 20); got != 2 {
		t.Errorf("CalcTotalPages(21, 20) = %d, want 2", got)
	}
	if got := CalcTotalPages(40, 20); got != 2 {
		t.Errorf("CalcTotalPages(40, 20) = %d, want 2", got)
	}
}

func TestDedupeStrings(t *testing.T) {
	if got := DedupeStrings(nil); got != nil {
		t.Errorf("DedupeStrings(nil) = %v, want nil", got)
	}
	got := DedupeStrings([]string{" a ", "", "b", "a", "  b  ", "c"})
	want := []string{"a", "b", "c"}
	if !slices.Equal(got, want) {
		t.Errorf("DedupeStrings = %v, want %v", got, want)
	}
}
