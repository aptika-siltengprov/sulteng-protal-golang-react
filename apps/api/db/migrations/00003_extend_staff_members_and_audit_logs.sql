-- +goose Up
ALTER TABLE staff_members
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS temp_password_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reset_required_before_enable BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS staff_members_deleted_at_created_at_idx
    ON staff_members (deleted_at, created_at DESC);

CREATE TABLE IF NOT EXISTS staff_audit_logs (
    id UUID PRIMARY KEY,
    actor_id UUID REFERENCES staff_members(id),
    target_staff_member_id UUID NOT NULL REFERENCES staff_members(id),
    action TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS staff_audit_logs_target_created_at_idx
    ON staff_audit_logs (target_staff_member_id, created_at DESC);

CREATE INDEX IF NOT EXISTS staff_audit_logs_actor_created_at_idx
    ON staff_audit_logs (actor_id, created_at DESC);

-- +goose Down
DROP TABLE IF EXISTS staff_audit_logs;

DROP INDEX IF EXISTS staff_members_deleted_at_created_at_idx;

ALTER TABLE staff_members
    DROP COLUMN IF EXISTS session_version,
    DROP COLUMN IF EXISTS reset_required_before_enable,
    DROP COLUMN IF EXISTS temp_password_expires_at,
    DROP COLUMN IF EXISTS must_change_password,
    DROP COLUMN IF EXISTS last_login_at,
    DROP COLUMN IF EXISTS deleted_at;
