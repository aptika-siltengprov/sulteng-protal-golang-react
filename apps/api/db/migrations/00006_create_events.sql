-- +goose Up
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    summary TEXT,
    description TEXT,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ,
    is_all_day BOOLEAN NOT NULL DEFAULT FALSE,
    timezone TEXT NOT NULL DEFAULT 'Asia/Makassar',
    attendance_mode TEXT NOT NULL DEFAULT 'in_person' CHECK (attendance_mode IN ('in_person', 'online', 'hybrid')),
    venue_name TEXT,
    venue_address TEXT,
    online_url TEXT,
    organizer TEXT,
    cover_image_url TEXT,
    contact_info TEXT,
    registration_url TEXT,
    category_id UUID REFERENCES categories(id),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
    published_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    archived_at TIMESTAMPTZ,
    created_by UUID REFERENCES staff_members(id),
    updated_by UUID REFERENCES staff_members(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT events_slug_key UNIQUE (slug),
    CONSTRAINT events_ends_at_after_starts_at CHECK (ends_at IS NULL OR ends_at >= starts_at)
);

CREATE INDEX IF NOT EXISTS events_archived_status_starts_at_idx
    ON events (archived_at, status, starts_at DESC);

CREATE INDEX IF NOT EXISTS events_category_id_idx
    ON events (category_id);

CREATE TABLE IF NOT EXISTS event_tags (
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id),
    PRIMARY KEY (event_id, tag_id)
);

CREATE INDEX IF NOT EXISTS event_tags_tag_id_idx
    ON event_tags (tag_id);

-- +goose Down
DROP TABLE IF EXISTS event_tags;
DROP TABLE IF EXISTS events;
