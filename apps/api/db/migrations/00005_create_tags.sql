-- +goose Up
CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT tags_slug_key UNIQUE (slug)
);

CREATE INDEX IF NOT EXISTS tags_archived_at_name_idx
    ON tags (archived_at, name);

-- +goose Down
DROP TABLE IF EXISTS tags;
