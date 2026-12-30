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
