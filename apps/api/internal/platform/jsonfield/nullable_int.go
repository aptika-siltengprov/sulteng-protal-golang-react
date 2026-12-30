package jsonfield

import (
	"bytes"
	"encoding/json"
)

type NullableInt struct {
	Set   bool
	Null  bool
	Value int32
}

func (n *NullableInt) UnmarshalJSON(data []byte) error {
	n.Set = true
	if bytes.Equal(bytes.TrimSpace(data), []byte("null")) {
		n.Null = true
		n.Value = 0
		return nil
	}
	var v int32
	if err := json.Unmarshal(data, &v); err != nil {
		return err
	}
	n.Null = false
	n.Value = v
	return nil
}

func (n NullableInt) MarshalJSON() ([]byte, error) {
	if !n.Set || n.Null {
		return []byte("null"), nil
	}
	return json.Marshal(n.Value)
}

func (n NullableInt) IsZero() bool {
	return !n.Set
}

func (n NullableInt) Pointer() *int32 {
	if !n.Set || n.Null {
		return nil
	}
	v := n.Value
	return &v
}
