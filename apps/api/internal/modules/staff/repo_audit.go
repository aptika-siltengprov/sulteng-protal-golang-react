package staff

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5/pgtype"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func (r *Repository) RecordAudit(ctx context.Context, entry AuditEntry) (AuditEntry, error) {
	return insertAuditTx(ctx, r.queries, entry)
}

func (r *Repository) ListAuditByTarget(ctx context.Context, targetID string) ([]AuditEntry, error) {
	pgTarget, err := platformdb.ParseUUID(targetID)
	if err != nil {
		return nil, ErrNotFound
	}
	rows, err := r.queries.ListStaffAuditLogsByTarget(ctx, pgTarget)
	if err != nil {
		return nil, fmt.Errorf("list staff audit logs: %w", err)
	}
	out := make([]AuditEntry, 0, len(rows))
	for _, row := range rows {
		var actorID *string
		if row.ActorID.Valid {
			s := row.ActorID.String()
			actorID = &s
		}
		meta := map[string]any{}
		if len(row.Metadata) > 0 {
			if err := json.Unmarshal(row.Metadata, &meta); err != nil {
				return nil, fmt.Errorf("decode audit metadata: %w", err)
			}
		}
		out = append(out, AuditEntry{
			ID:                  row.ID.String(),
			ActorID:             actorID,
			TargetStaffMemberID: row.TargetStaffMemberID.String(),
			Action:              row.Action,
			Metadata:            meta,
			CreatedAt:           row.CreatedAt.Time,
		})
	}
	return out, nil
}

func insertAuditTx(ctx context.Context, q *gendb.Queries, entry AuditEntry) (AuditEntry, error) {
	id, err := platformdb.NewUUIDv7()
	if err != nil {
		return AuditEntry{}, fmt.Errorf("generate audit log id: %w", err)
	}

	var pgActor pgtype.UUID
	if entry.ActorID != nil && strings.TrimSpace(*entry.ActorID) != "" {
		pgActor, err = platformdb.ParseUUID(*entry.ActorID)
		if err != nil {
			return AuditEntry{}, fmt.Errorf("parse audit actor id: %w", err)
		}
	}
	pgTarget, err := platformdb.ParseUUID(entry.TargetStaffMemberID)
	if err != nil {
		return AuditEntry{}, fmt.Errorf("parse audit target id: %w", err)
	}

	sanitized := sanitizeAuditMetadata(entry.Metadata)
	metaBytes, err := json.Marshal(sanitized)
	if err != nil {
		return AuditEntry{}, fmt.Errorf("encode audit metadata: %w", err)
	}

	row, err := q.InsertStaffAuditLog(ctx, gendb.InsertStaffAuditLogParams{
		ID:                  id,
		ActorID:             pgActor,
		TargetStaffMemberID: pgTarget,
		Action:              entry.Action,
		Metadata:            metaBytes,
	})
	if err != nil {
		return AuditEntry{}, fmt.Errorf("insert audit log: %w", err)
	}

	var outActor *string
	if row.ActorID.Valid {
		s := row.ActorID.String()
		outActor = &s
	}

	return AuditEntry{
		ID:                  row.ID.String(),
		ActorID:             outActor,
		TargetStaffMemberID: row.TargetStaffMemberID.String(),
		Action:              row.Action,
		Metadata:            sanitized,
		CreatedAt:           row.CreatedAt.Time,
	}, nil
}

func sanitizeAuditMetadata(meta map[string]any) map[string]any {
	out := make(map[string]any, len(meta))
	for k, v := range meta {
		if isSensitiveAuditKey(k) {
			continue
		}
		out[k] = sanitizeAuditValue(v)
	}
	return out
}

func sanitizeAuditValue(v any) any {
	switch val := v.(type) {
	case map[string]any:
		return sanitizeAuditMetadata(val)
	case []any:
		out := make([]any, len(val))
		for i, item := range val {
			out[i] = sanitizeAuditValue(item)
		}
		return out
	default:
		return v
	}
}

func isSensitiveAuditKey(k string) bool {
	lower := strings.ToLower(k)
	return strings.Contains(lower, "password") ||
		strings.Contains(lower, "secret") ||
		strings.Contains(lower, "token") ||
		strings.Contains(lower, "hash")
}
