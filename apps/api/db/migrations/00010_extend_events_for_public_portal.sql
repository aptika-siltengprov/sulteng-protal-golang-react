-- +goose Up
ALTER TABLE events
    ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS fee_label TEXT,
    ADD COLUMN IF NOT EXISTS regency TEXT,
    ADD COLUMN IF NOT EXISTS image_alt TEXT,
    ADD COLUMN IF NOT EXISTS capacity INTEGER CHECK (capacity IS NULL OR capacity >= 0),
    ADD COLUMN IF NOT EXISTS registered_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS rundown JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS speakers JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS related_article_id UUID REFERENCES articles(id) ON DELETE SET NULL;

ALTER TABLE events
    ADD CONSTRAINT events_registered_count_bounds
    CHECK (registered_count >= 0 AND (capacity IS NULL OR registered_count <= capacity));

CREATE INDEX IF NOT EXISTS events_related_article_id_idx
    ON events (related_article_id);

-- +goose Down
DROP INDEX IF EXISTS events_related_article_id_idx;
ALTER TABLE events
    DROP CONSTRAINT IF EXISTS events_registered_count_bounds,
    DROP COLUMN IF EXISTS related_article_id,
    DROP COLUMN IF EXISTS benefits,
    DROP COLUMN IF EXISTS requirements,
    DROP COLUMN IF EXISTS speakers,
    DROP COLUMN IF EXISTS rundown,
    DROP COLUMN IF EXISTS registered_count,
    DROP COLUMN IF EXISTS capacity,
    DROP COLUMN IF EXISTS image_alt,
    DROP COLUMN IF EXISTS regency,
    DROP COLUMN IF EXISTS fee_label,
    DROP COLUMN IF EXISTS featured;
