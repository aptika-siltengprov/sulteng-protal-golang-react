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

func TestValidateURLs_AcceptsUploadCoverImage(t *testing.T) {
	uploadCover := "/uploads/events/cover.png"
	if err := validateURLs(Event{CoverImageUrl: &uploadCover}); err != nil {
		t.Fatalf("expected /uploads/ coverImageUrl to be accepted, got %v", err)
	}

	traversal := "/uploads/../secret.png"
	if err := validateURLs(Event{CoverImageUrl: &traversal}); err == nil {
		t.Fatal("expected traversal coverImageUrl to be rejected")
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

func TestValidateSeatCounts(t *testing.T) {
	int32Ptr := func(v int32) *int32 { return &v }
	cases := []struct {
		name       string
		capacity   *int32
		registered int32
		wantErr    bool
	}{
		{"unlimited zero registered", nil, 0, false},
		{"unlimited positive registered", nil, 25, false},
		{"bounded exact fit", int32Ptr(100), 100, false},
		{"bounded zero capacity zero registered", int32Ptr(0), 0, false},
		{"negative capacity", int32Ptr(-1), 0, true},
		{"negative registered", int32Ptr(10), -1, true},
		{"negative registered unlimited", nil, -5, true},
		{"registered exceeds capacity", int32Ptr(50), 51, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := validateSeatCounts(tc.capacity, tc.registered)
			if (err != nil) != tc.wantErr {
				t.Fatalf("validateSeatCounts(%v, %d) err = %v, wantErr %v", tc.capacity, tc.registered, err, tc.wantErr)
			}
		})
	}
}

func TestNormalizeAndValidateRundown(t *testing.T) {
	speaker := "  Budi  "
	blankNote := "   "
	got, err := normalizeAndValidateRundown([]RundownItem{
		{Time: "  08:30  ", Title: "  Pembukaan  ", Speaker: &speaker, Note: &blankNote},
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(got) != 1 || got[0].Time != "08:30" || got[0].Title != "Pembukaan" {
		t.Fatalf("unexpected rundown item: %+v", got)
	}
	if got[0].Speaker == nil || *got[0].Speaker != "Budi" {
		t.Fatalf("expected trimmed speaker, got %v", got[0].Speaker)
	}
	if got[0].Note != nil {
		t.Fatalf("expected blank note normalized to nil, got %v", *got[0].Note)
	}

	empty, err := normalizeAndValidateRundown(nil)
	if err != nil || empty == nil || len(empty) != 0 {
		t.Fatalf("expected non-nil empty slice, got %#v err=%v", empty, err)
	}

	if _, err := normalizeAndValidateRundown([]RundownItem{{Time: "  ", Title: "Opening"}}); err == nil {
		t.Fatal("expected error for missing rundown time")
	}
	if _, err := normalizeAndValidateRundown([]RundownItem{{Time: "09:00", Title: ""}}); err == nil {
		t.Fatal("expected error for missing rundown title")
	}
}

func TestNormalizeAndValidateSpeakers(t *testing.T) {
	got, err := normalizeAndValidateSpeakers([]Speaker{
		{Name: "  Dr. Siti  ", Role: "  Kepala Dinas  ", Institution: "  Pemprov Sulteng  "},
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(got) != 1 || got[0].Name != "Dr. Siti" || got[0].Role != "Kepala Dinas" || got[0].Institution != "Pemprov Sulteng" {
		t.Fatalf("unexpected speaker: %+v", got)
	}

	empty, err := normalizeAndValidateSpeakers(nil)
	if err != nil || empty == nil || len(empty) != 0 {
		t.Fatalf("expected non-nil empty slice, got %#v err=%v", empty, err)
	}

	bad := []Speaker{
		{Name: " ", Role: "Role", Institution: "Inst"},
		{Name: "Name", Role: " ", Institution: "Inst"},
		{Name: "Name", Role: "Role", Institution: " "},
	}
	for _, sp := range bad {
		if _, err := normalizeAndValidateSpeakers([]Speaker{sp}); err == nil {
			t.Fatalf("expected error for speaker %+v", sp)
		}
	}
}

func TestNormalizeStringList(t *testing.T) {
	got := normalizeStringList([]string{"  KTP-el  ", "   ", "NIB"})
	if len(got) != 2 || got[0] != "KTP-el" || got[1] != "NIB" {
		t.Fatalf("unexpected list: %#v", got)
	}
	empty := normalizeStringList(nil)
	if empty == nil || len(empty) != 0 {
		t.Fatalf("expected non-nil empty slice, got %#v", empty)
	}
}
