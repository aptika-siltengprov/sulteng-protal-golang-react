-- +goose Up
ALTER TABLE articles
    ADD COLUMN IF NOT EXISTS publishing_unit TEXT,
    ADD COLUMN IF NOT EXISTS cover_image_alt TEXT,
    ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS blocks JSONB NOT NULL DEFAULT '[]'::jsonb;

-- +goose Down
ALTER TABLE articles
    DROP COLUMN IF EXISTS blocks,
    DROP COLUMN IF EXISTS featured,
    DROP COLUMN IF EXISTS cover_image_alt,
    DROP COLUMN IF EXISTS publishing_unit;
