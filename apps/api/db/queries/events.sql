-- name: CreateEvent :one
INSERT INTO events (
    id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    created_by, updated_by
)
VALUES (
    sqlc.arg(id), sqlc.arg(title), sqlc.arg(slug), sqlc.narg(summary), sqlc.narg(description),
    sqlc.arg(starts_at), sqlc.narg(ends_at), sqlc.arg(is_all_day), sqlc.arg(timezone),
    sqlc.arg(attendance_mode), sqlc.narg(venue_name), sqlc.narg(venue_address), sqlc.narg(online_url),
    sqlc.narg(organizer), sqlc.narg(cover_image_url), sqlc.narg(contact_info), sqlc.narg(registration_url),
    sqlc.narg(category_id), sqlc.arg(status), sqlc.narg(published_at), sqlc.narg(cancelled_at), sqlc.narg(cancellation_reason),
    sqlc.narg(created_by), sqlc.narg(updated_by)
)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at;

-- name: GetEventByID :one
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at
FROM events
WHERE id = sqlc.arg(id);

-- name: GetPublicEventBySlug :one
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at
FROM events
WHERE slug = sqlc.arg(slug)
    AND archived_at IS NULL
    AND status IN ('published', 'cancelled');

-- name: UpdateEvent :one
UPDATE events
SET
    title = sqlc.arg(title),
    slug = sqlc.arg(slug),
    summary = sqlc.narg(summary),
    description = sqlc.narg(description),
    starts_at = sqlc.arg(starts_at),
    ends_at = sqlc.narg(ends_at),
    is_all_day = sqlc.arg(is_all_day),
    timezone = sqlc.arg(timezone),
    attendance_mode = sqlc.arg(attendance_mode),
    venue_name = sqlc.narg(venue_name),
    venue_address = sqlc.narg(venue_address),
    online_url = sqlc.narg(online_url),
    organizer = sqlc.narg(organizer),
    cover_image_url = sqlc.narg(cover_image_url),
    contact_info = sqlc.narg(contact_info),
    registration_url = sqlc.narg(registration_url),
    category_id = sqlc.narg(category_id),
    status = sqlc.arg(status),
    published_at = sqlc.narg(published_at),
    cancelled_at = sqlc.narg(cancelled_at),
    cancellation_reason = sqlc.narg(cancellation_reason),
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at;

-- name: ArchiveEvent :one
UPDATE events
SET
    archived_at = COALESCE(archived_at, NOW()),
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at;

-- name: RestoreEvent :one
UPDATE events
SET
    archived_at = NULL,
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at;

-- name: CountAdminEvents :one
SELECT COUNT(*)::bigint
FROM events e
WHERE (
        (sqlc.arg(archived)::boolean = TRUE AND e.archived_at IS NOT NULL)
        OR (sqlc.arg(archived)::boolean = FALSE AND e.archived_at IS NULL)
    )
    AND (sqlc.arg(status_filter)::text = '' OR e.status = sqlc.arg(status_filter)::text)
    AND (sqlc.narg(category_id)::uuid IS NULL OR e.category_id = sqlc.narg(category_id)::uuid)
    AND (sqlc.arg(attendance_mode)::text = '' OR e.attendance_mode = sqlc.arg(attendance_mode)::text)
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(e.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(e.slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    );

-- name: ListAdminEvents :many
SELECT e.id, e.title, e.slug, e.summary, e.description,
    e.starts_at, e.ends_at, e.is_all_day, e.timezone,
    e.attendance_mode, e.venue_name, e.venue_address, e.online_url,
    e.organizer, e.cover_image_url, e.contact_info, e.registration_url,
    e.category_id, e.status, e.published_at, e.cancelled_at, e.cancellation_reason,
    e.archived_at, e.created_by, e.updated_by, e.created_at, e.updated_at
FROM events e
WHERE (
        (sqlc.arg(archived)::boolean = TRUE AND e.archived_at IS NOT NULL)
        OR (sqlc.arg(archived)::boolean = FALSE AND e.archived_at IS NULL)
    )
    AND (sqlc.arg(status_filter)::text = '' OR e.status = sqlc.arg(status_filter)::text)
    AND (sqlc.narg(category_id)::uuid IS NULL OR e.category_id = sqlc.narg(category_id)::uuid)
    AND (sqlc.arg(attendance_mode)::text = '' OR e.attendance_mode = sqlc.arg(attendance_mode)::text)
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(e.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(e.slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY e.starts_at DESC, e.created_at DESC, e.id ASC
LIMIT sqlc.arg(limit_count)::int
OFFSET sqlc.arg(offset_count)::int;

-- name: CountPublicEvents :one
SELECT COUNT(*)::bigint
FROM events e
LEFT JOIN categories c ON c.id = e.category_id
WHERE e.archived_at IS NULL
    AND e.status IN ('published', 'cancelled')
    AND (sqlc.arg(category_slug)::text = '' OR c.slug = sqlc.arg(category_slug)::text)
    AND (
        sqlc.arg(tag_slug)::text = ''
        OR EXISTS (
            SELECT 1
            FROM event_tags et
            JOIN tags t ON t.id = et.tag_id
            WHERE et.event_id = e.id AND t.slug = sqlc.arg(tag_slug)::text
        )
    )
    AND (sqlc.arg(attendance_mode)::text = '' OR e.attendance_mode = sqlc.arg(attendance_mode)::text)
    AND (
        sqlc.arg(timeframe)::text = 'all'
        OR (sqlc.arg(timeframe)::text = 'upcoming' AND COALESCE(e.ends_at, e.starts_at) >= NOW())
        OR (sqlc.arg(timeframe)::text = 'past' AND COALESCE(e.ends_at, e.starts_at) < NOW())
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(e.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(e.summary, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(e.slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    );

-- name: ListPublicEvents :many
SELECT e.id, e.title, e.slug, e.summary, e.description,
    e.starts_at, e.ends_at, e.is_all_day, e.timezone,
    e.attendance_mode, e.venue_name, e.venue_address, e.online_url,
    e.organizer, e.cover_image_url, e.contact_info, e.registration_url,
    e.category_id, e.status, e.published_at, e.cancelled_at, e.cancellation_reason,
    e.archived_at, e.created_by, e.updated_by, e.created_at, e.updated_at
FROM events e
LEFT JOIN categories c ON c.id = e.category_id
WHERE e.archived_at IS NULL
    AND e.status IN ('published', 'cancelled')
    AND (sqlc.arg(category_slug)::text = '' OR c.slug = sqlc.arg(category_slug)::text)
    AND (
        sqlc.arg(tag_slug)::text = ''
        OR EXISTS (
            SELECT 1
            FROM event_tags et
            JOIN tags t ON t.id = et.tag_id
            WHERE et.event_id = e.id AND t.slug = sqlc.arg(tag_slug)::text
        )
    )
    AND (sqlc.arg(attendance_mode)::text = '' OR e.attendance_mode = sqlc.arg(attendance_mode)::text)
    AND (
        sqlc.arg(timeframe)::text = 'all'
        OR (sqlc.arg(timeframe)::text = 'upcoming' AND COALESCE(e.ends_at, e.starts_at) >= NOW())
        OR (sqlc.arg(timeframe)::text = 'past' AND COALESCE(e.ends_at, e.starts_at) < NOW())
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(e.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(e.summary, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(e.slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY
    CASE WHEN sqlc.arg(timeframe)::text = 'upcoming' THEN e.starts_at END ASC,
    CASE WHEN sqlc.arg(timeframe)::text <> 'upcoming' THEN e.starts_at END DESC,
    e.id ASC
LIMIT sqlc.arg(limit_count)::int
OFFSET sqlc.arg(offset_count)::int;

-- name: DeleteEventTags :exec
DELETE FROM event_tags
WHERE event_id = sqlc.arg(event_id);

-- name: AddEventTag :exec
INSERT INTO event_tags (event_id, tag_id)
VALUES (sqlc.arg(event_id), sqlc.arg(tag_id))
ON CONFLICT (event_id, tag_id) DO NOTHING;

-- name: ListEventTagsByEventIDs :many
SELECT et.event_id, t.id, t.name, t.slug, t.archived_at
FROM event_tags et
JOIN tags t ON t.id = et.tag_id
WHERE et.event_id = ANY(sqlc.arg(event_ids)::uuid[])
ORDER BY t.name ASC, t.id ASC;

-- name: ListCategoriesByIDs :many
SELECT id, content_type, name, slug, archived_at
FROM categories
WHERE id = ANY(sqlc.arg(ids)::uuid[]);

-- name: CountEventsByCategoryID :one
SELECT COUNT(*)::bigint
FROM events
WHERE category_id = sqlc.arg(category_id);

-- name: CountEventsByTagID :one
SELECT COUNT(*)::bigint
FROM event_tags
WHERE tag_id = sqlc.arg(tag_id);

-- name: GetEventCategoryByID :one
SELECT id, content_type, name, slug, archived_at
FROM categories
WHERE id = sqlc.arg(id);

-- name: GetTagsByIDs :many
SELECT id, name, slug, archived_at
FROM tags
WHERE id = ANY(sqlc.arg(ids)::uuid[]);
