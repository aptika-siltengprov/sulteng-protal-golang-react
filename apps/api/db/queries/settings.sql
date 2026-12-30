-- name: GetSiteSettings :one
SELECT
    s.id,
    s.portal_name,
    s.portal_domain,
    s.agency_name,
    s.portal_description,
    s.copyright_text,
    s.office_name,
    s.office_address,
    s.office_phone,
    s.official_email,
    s.service_hours_label,
    s.helpdesk_whatsapp,
    s.office_maps_url,
    s.trust_note,
    s.standards_note,
    s.hotlines,
    s.social_links,
    s.updated_at,
    s.updated_by,
    m.display_name AS updated_by_display_name
FROM site_settings s
LEFT JOIN staff_members m ON m.id = s.updated_by
WHERE s.id = 1;

-- name: UpdateSiteSettings :one
UPDATE site_settings
SET
    portal_name = $1,
    portal_domain = $2,
    agency_name = $3,
    portal_description = $4,
    copyright_text = $5,
    office_name = $6,
    office_address = $7,
    office_phone = $8,
    official_email = $9,
    service_hours_label = $10,
    helpdesk_whatsapp = $11,
    office_maps_url = $12,
    trust_note = $13,
    standards_note = $14,
    hotlines = $15,
    social_links = $16,
    updated_at = NOW(),
    updated_by = $17
WHERE id = 1
RETURNING id;
