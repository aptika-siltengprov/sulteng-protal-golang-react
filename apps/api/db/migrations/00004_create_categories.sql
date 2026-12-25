-- +goose Up
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY,
    content_type TEXT NOT NULL CHECK (content_type IN ('article', 'event')),
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT categories_content_type_slug_key UNIQUE (content_type, slug)
);

CREATE INDEX IF NOT EXISTS categories_content_type_archived_at_name_idx
    ON categories (content_type, archived_at, name);

-- +goose Down
DROP TABLE IF EXISTS categories;
