package events

import (
	"testing"
)

func TestNormalizeSlug(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"  Rapat Koordinasi 2026!  ", "rapat-koordinasi-2026"},
		{"tech_summit--palu", "tech-summit-palu"},
		{"***", ""},
	}
	for _, tc := range cases {
		if got := NormalizeSlug(tc.in); got != tc.want {
			t.Errorf("NormalizeSlug(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestValidateTimezoneAndURL(t *testing.T) {
	if err := validateTimezone("Asia/Makassar"); err != nil {
		t.Fatalf("expected valid timezone: %v", err)
	}
	if err := validateTimezone("UTC+8"); err == nil {
		t.Fatal("expected invalid timezone error")
	}

	okURL := "https://example.com/register"
	if err := validateHTTPURL("registrationUrl", &okURL); err != nil {
		t.Fatalf("expected valid url: %v", err)
	}
	badURL := "javascript:alert(1)"
	if err := validateHTTPURL("registrationUrl", &badURL); err == nil {
		t.Fatal("expected invalid url error")
	}
	if err := validateHTTPURL("registrationUrl", nil); err != nil {
		t.Fatalf("nil url should be allowed: %v", err)
	}
}

func TestValidators(t *testing.T) {
	if !IsValidStatus(StatusDraft) || !IsValidStatus(StatusPublished) || !IsValidStatus(StatusCancelled) || IsValidStatus("archived") {
		t.Fatal("unexpected IsValidStatus result")
	}
	if !IsValidAttendanceMode(AttendanceInPerson) || !IsValidAttendanceMode(AttendanceOnline) || !IsValidAttendanceMode(AttendanceHybrid) || IsValidAttendanceMode("phone") {
		t.Fatal("unexpected IsValidAttendanceMode result")
	}
	if !IsValidTimeframe(TimeframeUpcoming) || !IsValidTimeframe(TimeframePast) || !IsValidTimeframe(TimeframeAll) || IsValidTimeframe("tomorrow") {
		t.Fatal("unexpected IsValidTimeframe result")
	}
}
