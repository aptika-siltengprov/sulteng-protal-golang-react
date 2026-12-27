package httpserver

import (
	"fmt"

	"github.com/google/uuid"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

func UUIDsToStrings(ids []openapi_types.UUID) []string {
	out := make([]string, 0, len(ids))
	for _, id := range ids {
		out = append(out, id.String())
	}
	return out
}

func ParseUUID(raw, field string) (openapi_types.UUID, error) {
	id, err := uuid.Parse(raw)
	if err != nil {
		return openapi_types.UUID{}, fmt.Errorf("parse %s: %w", field, err)
	}
	return id, nil
}

func ParseOptionalUUID(raw *string, field string) (*openapi_types.UUID, error) {
	if raw == nil {
		return nil, nil
	}
	id, err := ParseUUID(*raw, field)
	if err != nil {
		return nil, err
	}
	return &id, nil
}

func MapSlice[T, U any](items []T, fn func(T) (U, error)) ([]U, error) {
	out := make([]U, 0, len(items))
	for _, item := range items {
		mapped, err := fn(item)
		if err != nil {
			return nil, err
		}
		out = append(out, mapped)
	}
	return out, nil
}
