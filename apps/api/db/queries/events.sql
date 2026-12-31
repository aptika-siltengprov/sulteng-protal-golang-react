-- name: CreateEvent :one
INSERT INTO events (
    id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    created_by, updated_by
)
VALUES (
    sqlc.arg(id), sqlc.arg(title), sqlc.arg(slug), sqlc.narg(summary), sqlc.narg(description),
    sqlc.arg(starts_at), sqlc.narg(ends_at), sqlc.arg(is_all_day), sqlc.arg(timezone),
    sqlc.arg(attendance_mode), sqlc.narg(venue_name), sqlc.narg(venue_address), sqlc.narg(online_url),
    sqlc.narg(organizer), sqlc.narg(cover_image_url), sqlc.narg(contact_info), sqlc.narg(registration_url),
    sqlc.arg(featured), sqlc.narg(fee_label), sqlc.narg(regency), sqlc.narg(image_alt),
    sqlc.narg(capacity), sqlc.arg(registered_count),
    sqlc.arg(rundown), sqlc.arg(speakers), sqlc.arg(requirements), sqlc.arg(benefits),
    sqlc.narg(related_article_id),
    sqlc.narg(category_id), sqlc.arg(status), sqlc.narg(published_at), sqlc.narg(cancelled_at), sqlc.narg(cancellation_reason),
    sqlc.narg(created_by), sqlc.narg(updated_by)
)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id;

-- name: GetEventByID :one
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id
FROM events
WHERE id = sqlc.arg(id);

-- name: GetEventBySlug :one
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id
FROM events
WHERE slug = sqlc.arg(slug);

-- name: GetPublicEventBySlug :one
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id
FROM events
WHERE slug = sqlc.arg(slug)
    AND archived_at IS NULL
    AND status IN ('published', 'cancelled');

-- name: ListPublicEventsByIDs :many
SELECT id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id
FROM events
WHERE id = ANY(sqlc.arg(ids)::uuid[])
    AND archived_at IS NULL
    AND status = 'published';

-- name: UpdateEvent :one
UPDATE events
SET
    title = CASE WHEN sqlc.arg(set_title)::boolean THEN sqlc.arg(title) ELSE title END,
    slug = CASE WHEN sqlc.arg(set_slug)::boolean THEN sqlc.arg(slug) ELSE slug END,
    summary = CASE WHEN sqlc.arg(set_summary)::boolean THEN sqlc.narg(summary) ELSE summary END,
    description = CASE WHEN sqlc.arg(set_description)::boolean THEN sqlc.narg(description) ELSE description END,
    starts_at = CASE WHEN sqlc.arg(set_starts_at)::boolean THEN sqlc.arg(starts_at) ELSE starts_at END,
    ends_at = CASE WHEN sqlc.arg(set_ends_at)::boolean THEN sqlc.narg(ends_at) ELSE ends_at END,
    is_all_day = CASE WHEN sqlc.arg(set_is_all_day)::boolean THEN sqlc.arg(is_all_day) ELSE is_all_day END,
    timezone = CASE WHEN sqlc.arg(set_timezone)::boolean THEN sqlc.arg(timezone) ELSE timezone END,
    attendance_mode = CASE WHEN sqlc.arg(set_attendance_mode)::boolean THEN sqlc.arg(attendance_mode) ELSE attendance_mode END,
    venue_name = CASE WHEN sqlc.arg(set_venue_name)::boolean THEN sqlc.narg(venue_name) ELSE venue_name END,
    venue_address = CASE WHEN sqlc.arg(set_venue_address)::boolean THEN sqlc.narg(venue_address) ELSE venue_address END,
    online_url = CASE WHEN sqlc.arg(set_online_url)::boolean THEN sqlc.narg(online_url) ELSE online_url END,
    organizer = CASE WHEN sqlc.arg(set_organizer)::boolean THEN sqlc.narg(organizer) ELSE organizer END,
    cover_image_url = CASE WHEN sqlc.arg(set_cover_image_url)::boolean THEN sqlc.narg(cover_image_url) ELSE cover_image_url END,
    contact_info = CASE WHEN sqlc.arg(set_contact_info)::boolean THEN sqlc.narg(contact_info) ELSE contact_info END,
    registration_url = CASE WHEN sqlc.arg(set_registration_url)::boolean THEN sqlc.narg(registration_url) ELSE registration_url END,
    featured = CASE WHEN sqlc.arg(set_featured)::boolean THEN sqlc.arg(featured) ELSE featured END,
    fee_label = CASE WHEN sqlc.arg(set_fee_label)::boolean THEN sqlc.narg(fee_label) ELSE fee_label END,
    regency = CASE WHEN sqlc.arg(set_regency)::boolean THEN sqlc.narg(regency) ELSE regency END,
    image_alt = CASE WHEN sqlc.arg(set_image_alt)::boolean THEN sqlc.narg(image_alt) ELSE image_alt END,
    capacity = CASE WHEN sqlc.arg(set_capacity)::boolean THEN sqlc.narg(capacity) ELSE capacity END,
    registered_count = CASE WHEN sqlc.arg(set_registered_count)::boolean THEN sqlc.arg(registered_count) ELSE registered_count END,
    rundown = CASE WHEN sqlc.arg(set_rundown)::boolean THEN sqlc.arg(rundown) ELSE rundown END,
    speakers = CASE WHEN sqlc.arg(set_speakers)::boolean THEN sqlc.arg(speakers) ELSE speakers END,
    requirements = CASE WHEN sqlc.arg(set_requirements)::boolean THEN sqlc.arg(requirements) ELSE requirements END,
    benefits = CASE WHEN sqlc.arg(set_benefits)::boolean THEN sqlc.arg(benefits) ELSE benefits END,
    related_article_id = CASE WHEN sqlc.arg(set_related_article_id)::boolean THEN sqlc.narg(related_article_id) ELSE related_article_id END,
    category_id = CASE WHEN sqlc.arg(set_category_id)::boolean THEN sqlc.narg(category_id) ELSE category_id END,
    status = CASE WHEN sqlc.arg(set_status)::boolean THEN sqlc.arg(status) ELSE status END,
    published_at = CASE WHEN sqlc.arg(set_published_at)::boolean THEN sqlc.narg(published_at) ELSE published_at END,
    cancelled_at = CASE WHEN sqlc.arg(set_cancelled_at)::boolean THEN sqlc.narg(cancelled_at) ELSE cancelled_at END,
    cancellation_reason = CASE WHEN sqlc.arg(set_cancellation_reason)::boolean THEN sqlc.narg(cancellation_reason) ELSE cancellation_reason END,
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id;

-- name: AdjustEventRegisteredCount :one
UPDATE events
SET
    registered_count = registered_count + sqlc.arg(delta)::int,
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
    AND registered_count::bigint + sqlc.arg(delta)::bigint >= 0
    AND registered_count::bigint + sqlc.arg(delta)::bigint <= 2147483647
    AND (capacity IS NULL OR registered_count::bigint + sqlc.arg(delta)::bigint <= capacity::bigint)
RETURNING id, title, slug, summary, description,
    starts_at, ends_at, is_all_day, timezone,
    attendance_mode, venue_name, venue_address, online_url,
    organizer, cover_image_url, contact_info, registration_url,
    category_id, status, published_at, cancelled_at, cancellation_reason,
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id;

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
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id;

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
    archived_at, created_by, updated_by, created_at, updated_at,
    featured, fee_label, regency, image_alt,
    capacity, registered_count,
    rundown, speakers, requirements, benefits,
    related_article_id;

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
    e.archived_at, e.created_by, e.updated_by, e.created_at, e.updated_at,
    e.featured, e.fee_label, e.regency, e.image_alt,
    e.capacity, e.registered_count,
    e.rundown, e.speakers, e.requirements, e.benefits,
    e.related_article_id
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
WHERE e.archived_at IS NULL
    AND e.status IN ('published', 'cancelled')
    AND (sqlc.narg(category_id)::uuid IS NULL OR e.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.narg(tag_id)::uuid IS NULL
        OR EXISTS (
            SELECT 1
            FROM event_tags et
            WHERE et.event_id = e.id AND et.tag_id = sqlc.narg(tag_id)::uuid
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
    e.archived_at, e.created_by, e.updated_by, e.created_at, e.updated_at,
    e.featured, e.fee_label, e.regency, e.image_alt,
    e.capacity, e.registered_count,
    e.rundown, e.speakers, e.requirements, e.benefits,
    e.related_article_id
FROM events e
WHERE e.archived_at IS NULL
    AND e.status IN ('published', 'cancelled')
    AND (sqlc.narg(category_id)::uuid IS NULL OR e.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.narg(tag_id)::uuid IS NULL
        OR EXISTS (
            SELECT 1
            FROM event_tags et
            WHERE et.event_id = e.id AND et.tag_id = sqlc.narg(tag_id)::uuid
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

-- name: ListEventTagIDsByEventIDs :many
SELECT event_id, tag_id
FROM event_tags
WHERE event_id = ANY(sqlc.arg(event_ids)::uuid[])
ORDER BY tag_id ASC;

-- name: CountEventsByCategoryID :one
SELECT COUNT(*)::bigint
FROM events
WHERE category_id = sqlc.arg(category_id);

-- name: CountEventsByCategoryIDs :many
SELECT category_id, COUNT(*)::bigint AS count
FROM events
WHERE category_id = ANY(sqlc.arg(category_ids)::uuid[])
GROUP BY category_id;

-- name: CountEventsByTagID :one
SELECT COUNT(*)::bigint
FROM event_tags
WHERE tag_id = sqlc.arg(tag_id);

-- name: CountEventsByTagIDs :many
SELECT tag_id, COUNT(*)::bigint AS count
FROM event_tags
WHERE tag_id = ANY(sqlc.arg(tag_ids)::uuid[])
GROUP BY tag_id;
