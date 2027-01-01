-- +goose Up
ALTER TABLE articles
    DROP COLUMN IF EXISTS body;

-- +goose Down
ALTER TABLE articles
    ADD COLUMN IF NOT EXISTS body TEXT;
