-- name: GetPortalNavigation :one
SELECT
    n.id,
    n.variant,
    n.cta,
    n.menus,
    n.version,
    n.updated_at,
    n.updated_by,
    m.display_name AS updated_by_display_name
FROM portal_navigation n
LEFT JOIN staff_members m ON m.id = n.updated_by
WHERE n.id = 1;

-- name: UpdatePortalNavigation :one
WITH updated AS (
    UPDATE portal_navigation
    SET
        variant = $1,
        cta = $2,
        menus = $3,
        version = version + 1,
        updated_at = NOW(),
        updated_by = $4
    WHERE id = 1 AND version = $5
    RETURNING id, variant, cta, menus, version, updated_at, updated_by
)
SELECT
    u.id,
    u.variant,
    u.cta,
    u.menus,
    u.version,
    u.updated_at,
    u.updated_by,
    m.display_name AS updated_by_display_name
FROM updated u
LEFT JOIN staff_members m ON m.id = u.updated_by;
