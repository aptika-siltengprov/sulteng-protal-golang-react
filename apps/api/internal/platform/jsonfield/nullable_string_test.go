package jsonfield

import (
	"encoding/json"
	"testing"
)

func TestNullableStringUnmarshalThreeStates(t *testing.T) {
	type payload struct {
		Summary NullableString `json:"summary"`
	}

	var omitted payload
	if err := json.Unmarshal([]byte(`{}`), &omitted); err != nil {
		t.Fatalf("omitted: %v", err)
	}
	if omitted.Summary.Set || omitted.Summary.Null || omitted.Summary.Pointer() != nil || !omitted.Summary.IsZero() {
		t.Fatalf("unexpected omitted state: %+v", omitted.Summary)
	}

	var explicitNull payload
	if err := json.Unmarshal([]byte(`{"summary":null}`), &explicitNull); err != nil {
		t.Fatalf("null: %v", err)
	}
	if !explicitNull.Summary.Set || !explicitNull.Summary.Null || explicitNull.Summary.Pointer() != nil {
		t.Fatalf("unexpected null state: %+v", explicitNull.Summary)
	}

	var withValue payload
	if err := json.Unmarshal([]byte(`{"summary":"hello"}`), &withValue); err != nil {
		t.Fatalf("value: %v", err)
	}
	if !withValue.Summary.Set || withValue.Summary.Null || withValue.Summary.Value != "hello" {
		t.Fatalf("unexpected value state: %+v", withValue.Summary)
	}
	if p := withValue.Summary.Pointer(); p == nil || *p != "hello" {
		t.Fatalf("unexpected pointer: %v", p)
	}

	var invalid payload
	if err := json.Unmarshal([]byte(`{"summary":123}`), &invalid); err == nil {
		t.Fatal("expected error for non-string JSON value")
	}
}

func TestNullableStringMarshal(t *testing.T) {
	cases := []struct {
		in   NullableString
		want string
	}{
		{NullableString{}, "null"},
		{NullableString{Set: true, Null: true}, "null"},
		{NullableString{Set: true, Value: "abc"}, `"abc"`},
	}
	for _, tc := range cases {
		b, err := json.Marshal(tc.in)
		if err != nil {
			t.Fatalf("Marshal(%+v): %v", tc.in, err)
		}
		if string(b) != tc.want {
			t.Fatalf("Marshal(%+v) = %s, want %s", tc.in, string(b), tc.want)
		}
	}
}
