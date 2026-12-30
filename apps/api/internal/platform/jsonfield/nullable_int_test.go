package jsonfield

import (
	"encoding/json"
	"testing"
)

func TestNullableIntUnmarshalThreeStates(t *testing.T) {
	type payload struct {
		Capacity NullableInt `json:"capacity"`
	}

	var omitted payload
	if err := json.Unmarshal([]byte(`{}`), &omitted); err != nil {
		t.Fatalf("omitted: %v", err)
	}
	if omitted.Capacity.Set || omitted.Capacity.Null || omitted.Capacity.Pointer() != nil || !omitted.Capacity.IsZero() {
		t.Fatalf("unexpected omitted state: %+v", omitted.Capacity)
	}

	var explicitNull payload
	if err := json.Unmarshal([]byte(`{"capacity":null}`), &explicitNull); err != nil {
		t.Fatalf("null: %v", err)
	}
	if !explicitNull.Capacity.Set || !explicitNull.Capacity.Null || explicitNull.Capacity.Pointer() != nil {
		t.Fatalf("unexpected null state: %+v", explicitNull.Capacity)
	}

	var withValue payload
	if err := json.Unmarshal([]byte(`{"capacity":120}`), &withValue); err != nil {
		t.Fatalf("value: %v", err)
	}
	if !withValue.Capacity.Set || withValue.Capacity.Null || withValue.Capacity.Value != 120 {
		t.Fatalf("unexpected value state: %+v", withValue.Capacity)
	}
	if p := withValue.Capacity.Pointer(); p == nil || *p != 120 {
		t.Fatalf("unexpected pointer: %v", p)
	}

	var invalid payload
	if err := json.Unmarshal([]byte(`{"capacity":"120"}`), &invalid); err == nil {
		t.Fatal("expected error for non-integer JSON value")
	}
}

func TestNullableIntMarshal(t *testing.T) {
	cases := []struct {
		in   NullableInt
		want string
	}{
		{NullableInt{}, "null"},
		{NullableInt{Set: true, Null: true}, "null"},
		{NullableInt{Set: true, Value: 42}, "42"},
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
