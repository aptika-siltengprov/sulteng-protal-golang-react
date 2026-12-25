-- +goose Up
CREATE TABLE IF NOT EXISTS articles (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    excerpt TEXT,
    body TEXT,
    cover_image_url TEXT,
    category_id UUID REFERENCES categories(id),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    published_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    created_by UUID REFERENCES staff_members(id),
    updated_by UUID REFERENCES staff_members(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT articles_slug_key UNIQUE (slug)
);

CREATE INDEX IF NOT EXISTS articles_archived_status_updated_at_idx
    ON articles (archived_at, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS articles_archived_status_published_at_idx
    ON articles (archived_at, status, published_at DESC);

CREATE INDEX IF NOT EXISTS articles_category_id_idx
    ON articles (category_id);

CREATE TABLE IF NOT EXISTS article_tags (
    article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id),
    PRIMARY KEY (article_id, tag_id)
);

CREATE INDEX IF NOT EXISTS article_tags_tag_id_idx
    ON article_tags (tag_id);

-- +goose Down
DROP TABLE IF EXISTS article_tags;
DROP TABLE IF EXISTS articles;
