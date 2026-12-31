-- name: CreateArticle :one
INSERT INTO articles (
    id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    created_by, updated_by,
    publishing_unit, cover_image_alt, featured, blocks
)
VALUES (
    sqlc.arg(id), sqlc.arg(title), sqlc.arg(slug), sqlc.narg(excerpt), sqlc.narg(body), sqlc.narg(cover_image_url),
    sqlc.narg(category_id), sqlc.arg(status), sqlc.narg(published_at),
    sqlc.narg(created_by), sqlc.narg(updated_by),
    sqlc.narg(publishing_unit), sqlc.narg(cover_image_alt), sqlc.arg(featured)::boolean, sqlc.arg(blocks)::jsonb
)
RETURNING id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks;

-- name: GetArticleByID :one
SELECT id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks
FROM articles
WHERE id = sqlc.arg(id);

-- name: ListArticlesByIDs :many
SELECT id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks
FROM articles
WHERE id = ANY(sqlc.arg(ids)::uuid[]);

-- name: GetPublicArticleBySlug :one
SELECT id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks
FROM articles
WHERE slug = sqlc.arg(slug)
    AND archived_at IS NULL
    AND status = 'published';

-- name: UpdateArticle :one
UPDATE articles
SET
    title = CASE WHEN sqlc.arg(set_title)::boolean THEN sqlc.arg(title) ELSE title END,
    slug = CASE WHEN sqlc.arg(set_slug)::boolean THEN sqlc.arg(slug) ELSE slug END,
    excerpt = CASE WHEN sqlc.arg(set_excerpt)::boolean THEN sqlc.narg(excerpt) ELSE excerpt END,
    body = CASE WHEN sqlc.arg(set_body)::boolean THEN sqlc.narg(body) ELSE body END,
    cover_image_url = CASE WHEN sqlc.arg(set_cover_image_url)::boolean THEN sqlc.narg(cover_image_url) ELSE cover_image_url END,
    category_id = CASE WHEN sqlc.arg(set_category_id)::boolean THEN sqlc.narg(category_id) ELSE category_id END,
    status = CASE WHEN sqlc.arg(set_status)::boolean THEN sqlc.arg(status) ELSE status END,
    published_at = CASE WHEN sqlc.arg(set_published_at)::boolean THEN sqlc.narg(published_at) ELSE published_at END,
    publishing_unit = CASE WHEN sqlc.arg(set_publishing_unit)::boolean THEN sqlc.narg(publishing_unit) ELSE publishing_unit END,
    cover_image_alt = CASE WHEN sqlc.arg(set_cover_image_alt)::boolean THEN sqlc.narg(cover_image_alt) ELSE cover_image_alt END,
    featured = CASE WHEN sqlc.arg(set_featured)::boolean THEN sqlc.arg(featured)::boolean ELSE featured END,
    blocks = CASE WHEN sqlc.arg(set_blocks)::boolean THEN sqlc.arg(blocks)::jsonb ELSE blocks END,
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks;

-- name: ArchiveArticle :one
UPDATE articles
SET
    archived_at = COALESCE(archived_at, NOW()),
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks;

-- name: RestoreArticle :one
UPDATE articles
SET
    archived_at = NULL,
    updated_by = sqlc.narg(updated_by),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, title, slug, excerpt, body, cover_image_url,
    category_id, status, published_at,
    archived_at, created_by, updated_by, created_at, updated_at,
    publishing_unit, cover_image_alt, featured, blocks;

-- name: CountAdminArticles :one
SELECT COUNT(*)::bigint
FROM articles a
WHERE (
        (sqlc.arg(archived)::boolean = TRUE AND a.archived_at IS NOT NULL)
        OR (sqlc.arg(archived)::boolean = FALSE AND a.archived_at IS NULL)
    )
    AND (sqlc.arg(status_filter)::text = '' OR a.status = sqlc.arg(status_filter)::text)
    AND (sqlc.narg(category_id)::uuid IS NULL OR a.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(a.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(a.excerpt, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    );

-- name: ListAdminArticles :many
SELECT a.id, a.title, a.slug, a.excerpt, a.body, a.cover_image_url,
    a.category_id, a.status, a.published_at,
    a.archived_at, a.created_by, a.updated_by, a.created_at, a.updated_at,
    a.publishing_unit, a.cover_image_alt, a.featured, a.blocks
FROM articles a
WHERE (
        (sqlc.arg(archived)::boolean = TRUE AND a.archived_at IS NOT NULL)
        OR (sqlc.arg(archived)::boolean = FALSE AND a.archived_at IS NULL)
    )
    AND (sqlc.arg(status_filter)::text = '' OR a.status = sqlc.arg(status_filter)::text)
    AND (sqlc.narg(category_id)::uuid IS NULL OR a.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(a.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(a.excerpt, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY a.updated_at DESC, a.created_at DESC, a.id ASC
LIMIT sqlc.arg(limit_count)::int
OFFSET sqlc.arg(offset_count)::int;

-- name: CountPublicArticles :one
SELECT COUNT(*)::bigint
FROM articles a
WHERE a.archived_at IS NULL
    AND a.status = 'published'
    AND (sqlc.narg(category_id)::uuid IS NULL OR a.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.narg(tag_id)::uuid IS NULL
        OR EXISTS (
            SELECT 1
            FROM article_tags at
            WHERE at.article_id = a.id AND at.tag_id = sqlc.narg(tag_id)::uuid
        )
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(a.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(a.excerpt, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    );

-- name: ListPublicArticles :many
SELECT a.id, a.title, a.slug, a.excerpt, a.body, a.cover_image_url,
    a.category_id, a.status, a.published_at,
    a.archived_at, a.created_by, a.updated_by, a.created_at, a.updated_at,
    a.publishing_unit, a.cover_image_alt, a.featured, a.blocks
FROM articles a
WHERE a.archived_at IS NULL
    AND a.status = 'published'
    AND (sqlc.narg(category_id)::uuid IS NULL OR a.category_id = sqlc.narg(category_id)::uuid)
    AND (
        sqlc.narg(tag_id)::uuid IS NULL
        OR EXISTS (
            SELECT 1
            FROM article_tags at
            WHERE at.article_id = a.id AND at.tag_id = sqlc.narg(tag_id)::uuid
        )
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(a.title) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(COALESCE(a.excerpt, '')) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY a.featured DESC, a.published_at DESC, a.created_at DESC, a.id ASC
LIMIT sqlc.arg(limit_count)::int
OFFSET sqlc.arg(offset_count)::int;

-- name: ListRelatedPublicArticles :many
SELECT a.id, a.title, a.slug, a.excerpt, a.body, a.cover_image_url,
    a.category_id, a.status, a.published_at,
    a.archived_at, a.created_by, a.updated_by, a.created_at, a.updated_at,
    a.publishing_unit, a.cover_image_alt, a.featured, a.blocks
FROM articles a
WHERE a.archived_at IS NULL
    AND a.status = 'published'
    AND a.id <> sqlc.arg(exclude_id)::uuid
ORDER BY
    CASE
        WHEN sqlc.narg(category_id)::uuid IS NOT NULL AND a.category_id = sqlc.narg(category_id)::uuid THEN 0
        ELSE 1
    END ASC,
    a.published_at DESC,
    a.created_at DESC,
    a.id ASC
LIMIT sqlc.arg(limit_count)::int;

-- name: GetPrevPublicArticle :one
SELECT a.id, a.title, a.slug, a.excerpt, a.body, a.cover_image_url,
    a.category_id, a.status, a.published_at,
    a.archived_at, a.created_by, a.updated_by, a.created_at, a.updated_at,
    a.publishing_unit, a.cover_image_alt, a.featured, a.blocks
FROM articles a
WHERE a.archived_at IS NULL
    AND a.status = 'published'
    AND a.published_at IS NOT NULL
    AND (
        a.published_at < sqlc.arg(published_at)::timestamptz
        OR (a.published_at = sqlc.arg(published_at)::timestamptz AND a.id < sqlc.arg(article_id)::uuid)
    )
ORDER BY a.published_at DESC, a.id DESC
LIMIT 1;

-- name: GetNextPublicArticle :one
SELECT a.id, a.title, a.slug, a.excerpt, a.body, a.cover_image_url,
    a.category_id, a.status, a.published_at,
    a.archived_at, a.created_by, a.updated_by, a.created_at, a.updated_at,
    a.publishing_unit, a.cover_image_alt, a.featured, a.blocks
FROM articles a
WHERE a.archived_at IS NULL
    AND a.status = 'published'
    AND a.published_at IS NOT NULL
    AND (
        a.published_at > sqlc.arg(published_at)::timestamptz
        OR (a.published_at = sqlc.arg(published_at)::timestamptz AND a.id > sqlc.arg(article_id)::uuid)
    )
ORDER BY a.published_at ASC, a.id ASC
LIMIT 1;

-- name: DeleteArticleTags :exec
DELETE FROM article_tags
WHERE article_id = sqlc.arg(article_id);

-- name: AddArticleTag :exec
INSERT INTO article_tags (article_id, tag_id)
VALUES (sqlc.arg(article_id), sqlc.arg(tag_id))
ON CONFLICT (article_id, tag_id) DO NOTHING;

-- name: ListArticleTagIDsByArticleIDs :many
SELECT article_id, tag_id
FROM article_tags
WHERE article_id = ANY(sqlc.arg(article_ids)::uuid[])
ORDER BY tag_id ASC;

-- name: CountArticlesByCategoryID :one
SELECT COUNT(*)::bigint
FROM articles
WHERE category_id = sqlc.arg(category_id);

-- name: CountArticlesByCategoryIDs :many
SELECT category_id, COUNT(*)::bigint AS count
FROM articles
WHERE category_id = ANY(sqlc.arg(category_ids)::uuid[])
GROUP BY category_id;

-- name: CountArticlesByTagID :one
SELECT COUNT(*)::bigint
FROM article_tags
WHERE tag_id = sqlc.arg(tag_id);

-- name: CountArticlesByTagIDs :many
SELECT tag_id, COUNT(*)::bigint AS count
FROM article_tags
WHERE tag_id = ANY(sqlc.arg(tag_ids)::uuid[])
GROUP BY tag_id;
