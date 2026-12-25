-- name: CreateCategory :one
INSERT INTO categories (id, content_type, name, slug, description)
VALUES (
    sqlc.arg(id),
    sqlc.arg(content_type),
    sqlc.arg(name),
    sqlc.arg(slug),
    sqlc.narg(description)
)
RETURNING id, content_type, name, slug, description, archived_at, created_at, updated_at;

-- name: GetCategoryByID :one
SELECT id, content_type, name, slug, description, archived_at, created_at, updated_at
FROM categories
WHERE id = sqlc.arg(id);

-- name: GetCategoryByContentTypeAndSlug :one
SELECT id, content_type, name, slug, description, archived_at, created_at, updated_at
FROM categories
WHERE content_type = sqlc.arg(content_type) AND slug = sqlc.arg(slug);

-- name: ListCategoriesByIDs :many
SELECT id, content_type, name, slug, description, archived_at, created_at, updated_at
FROM categories
WHERE id = ANY(sqlc.arg(ids)::uuid[]);

-- name: ListCategories :many
SELECT id, content_type, name, slug, description, archived_at, created_at, updated_at
FROM categories
WHERE (sqlc.arg(content_type)::text = '' OR content_type = sqlc.arg(content_type)::text)
    AND (
        sqlc.arg(status_filter)::text = 'all'
        OR (sqlc.arg(status_filter)::text = 'active' AND archived_at IS NULL)
        OR (sqlc.arg(status_filter)::text = 'archived' AND archived_at IS NOT NULL)
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(name) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY content_type ASC, name ASC, id ASC;

-- name: UpdateCategory :one
UPDATE categories
SET
    name = CASE WHEN sqlc.arg(set_name)::boolean THEN sqlc.arg(name) ELSE name END,
    slug = CASE WHEN sqlc.arg(set_slug)::boolean THEN sqlc.arg(slug) ELSE slug END,
    description = CASE WHEN sqlc.arg(set_description)::boolean THEN sqlc.narg(description) ELSE description END,
    updated_at = CASE
        WHEN sqlc.arg(set_name)::boolean
            OR sqlc.arg(set_slug)::boolean
            OR sqlc.arg(set_description)::boolean
        THEN NOW()
        ELSE updated_at
    END
WHERE id = sqlc.arg(id)
    AND (NOT sqlc.arg(has_content_type)::boolean OR content_type = sqlc.arg(content_type)::text)
RETURNING id, content_type, name, slug, description, archived_at, created_at, updated_at;

-- name: ArchiveCategory :one
UPDATE categories
SET
    archived_at = COALESCE(archived_at, NOW()),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, content_type, name, slug, description, archived_at, created_at, updated_at;

-- name: RestoreCategory :one
UPDATE categories
SET
    archived_at = NULL,
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, content_type, name, slug, description, archived_at, created_at, updated_at;

-- name: DeleteCategory :execrows
DELETE FROM categories
WHERE id = sqlc.arg(id);

-- name: CreateTag :one
INSERT INTO tags (id, name, slug, description)
VALUES (
    sqlc.arg(id),
    sqlc.arg(name),
    sqlc.arg(slug),
    sqlc.narg(description)
)
RETURNING id, name, slug, description, archived_at, created_at, updated_at;

-- name: GetTagByID :one
SELECT id, name, slug, description, archived_at, created_at, updated_at
FROM tags
WHERE id = sqlc.arg(id);

-- name: GetTagBySlug :one
SELECT id, name, slug, description, archived_at, created_at, updated_at
FROM tags
WHERE slug = sqlc.arg(slug);

-- name: ListTagsByIDs :many
SELECT id, name, slug, description, archived_at, created_at, updated_at
FROM tags
WHERE id = ANY(sqlc.arg(ids)::uuid[])
ORDER BY name ASC, id ASC;

-- name: ListTags :many
SELECT id, name, slug, description, archived_at, created_at, updated_at
FROM tags
WHERE (
        sqlc.arg(status_filter)::text = 'all'
        OR (sqlc.arg(status_filter)::text = 'active' AND archived_at IS NULL)
        OR (sqlc.arg(status_filter)::text = 'archived' AND archived_at IS NOT NULL)
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(name) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(slug) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
ORDER BY name ASC, id ASC;

-- name: UpdateTag :one
UPDATE tags
SET
    name = CASE WHEN sqlc.arg(set_name)::boolean THEN sqlc.arg(name) ELSE name END,
    slug = CASE WHEN sqlc.arg(set_slug)::boolean THEN sqlc.arg(slug) ELSE slug END,
    description = CASE WHEN sqlc.arg(set_description)::boolean THEN sqlc.narg(description) ELSE description END,
    updated_at = CASE
        WHEN sqlc.arg(set_name)::boolean
            OR sqlc.arg(set_slug)::boolean
            OR sqlc.arg(set_description)::boolean
        THEN NOW()
        ELSE updated_at
    END
WHERE id = sqlc.arg(id)
RETURNING id, name, slug, description, archived_at, created_at, updated_at;

-- name: ArchiveTag :one
UPDATE tags
SET
    archived_at = COALESCE(archived_at, NOW()),
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, name, slug, description, archived_at, created_at, updated_at;

-- name: RestoreTag :one
UPDATE tags
SET
    archived_at = NULL,
    updated_at = NOW()
WHERE id = sqlc.arg(id)
RETURNING id, name, slug, description, archived_at, created_at, updated_at;

-- name: DeleteTag :execrows
DELETE FROM tags
WHERE id = sqlc.arg(id);
