package jsonfield

import (
	"bytes"
	"encoding/json"
)

type NullableString struct {
	Set   bool
	Null  bool
	Value string
}

func (n *NullableString) UnmarshalJSON(data []byte) error {
	n.Set = true
	if bytes.Equal(bytes.TrimSpace(data), []byte("null")) {
		n.Null = true
		n.Value = ""
		return nil
	}
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	n.Null = false
	n.Value = s
	return nil
}

func (n NullableString) MarshalJSON() ([]byte, error) {
	if !n.Set || n.Null {
		return []byte("null"), nil
	}
	return json.Marshal(n.Value)
}

func (n NullableString) IsZero() bool {
	return !n.Set
}

func (n NullableString) Pointer() *string {
	if !n.Set || n.Null {
		return nil
	}
	v := n.Value
	return &v
}
