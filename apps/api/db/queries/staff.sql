-- name: GetStaffMemberByEmail :one
SELECT
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at
FROM staff_members
WHERE LOWER(email) = LOWER(sqlc.arg(email));

-- name: GetStaffMemberByID :one
SELECT
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at
FROM staff_members
WHERE id = sqlc.arg(id);

-- name: GetStaffMemberByIDForUpdate :one
SELECT
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at
FROM staff_members
WHERE id = sqlc.arg(id)
FOR UPDATE;

-- name: ListRolesByStaffMemberID :many
SELECT r.id, r.name, r.description
FROM roles r
INNER JOIN staff_member_roles smr ON smr.role_id = r.id
WHERE smr.staff_member_id = sqlc.arg(staff_member_id)
ORDER BY r.name;

-- name: ListRolesByStaffMemberIDs :many
SELECT smr.staff_member_id, r.name
FROM roles r
INNER JOIN staff_member_roles smr ON smr.role_id = r.id
WHERE smr.staff_member_id = ANY(sqlc.arg(staff_member_ids)::uuid[])
ORDER BY smr.staff_member_id, r.name;

-- name: UpsertStaffMember :one
INSERT INTO staff_members (id, email, display_name, password_hash, is_active)
VALUES (
    sqlc.arg(id),
    LOWER(sqlc.arg(email)),
    sqlc.arg(display_name),
    sqlc.narg(password_hash),
    sqlc.arg(is_active)
)
ON CONFLICT ((LOWER(email))) DO UPDATE
SET
    display_name = EXCLUDED.display_name,
    password_hash = EXCLUDED.password_hash,
    is_active = EXCLUDED.is_active,
    updated_at = NOW()
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: CreateStaffMember :one
INSERT INTO staff_members (
    id, email, display_name, password_hash, is_active,
    must_change_password, temp_password_expires_at, reset_required_before_enable
)
VALUES (
    sqlc.arg(id),
    LOWER(sqlc.arg(email)),
    sqlc.arg(display_name),
    sqlc.narg(password_hash),
    sqlc.arg(is_active),
    sqlc.arg(must_change_password),
    sqlc.narg(temp_password_expires_at),
    sqlc.arg(reset_required_before_enable)
)
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: UpdateStaffMemberDetails :one
UPDATE staff_members
SET
    email = LOWER(sqlc.arg(email)),
    display_name = sqlc.arg(display_name),
    session_version = CASE WHEN sqlc.arg(bump_session_version)::boolean THEN session_version + 1 ELSE session_version END,
    updated_at = NOW()
WHERE id = sqlc.arg(id) AND deleted_at IS NULL
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: DisableStaffMember :one
UPDATE staff_members
SET
    is_active = FALSE,
    session_version = session_version + 1,
    updated_at = NOW()
WHERE id = sqlc.arg(id) AND deleted_at IS NULL
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: EnableStaffMember :one
UPDATE staff_members
SET
    is_active = TRUE,
    updated_at = NOW()
WHERE id = sqlc.arg(id)
    AND deleted_at IS NULL
    AND reset_required_before_enable = FALSE
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: SoftDeleteStaffMember :one
UPDATE staff_members
SET
    is_active = FALSE,
    deleted_at = NOW(),
    reset_required_before_enable = TRUE,
    session_version = session_version + 1,
    updated_at = NOW()
WHERE id = sqlc.arg(id) AND deleted_at IS NULL
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: RestoreStaffMember :one
UPDATE staff_members
SET
    is_active = FALSE,
    deleted_at = NULL,
    reset_required_before_enable = TRUE,
    updated_at = NOW()
WHERE id = sqlc.arg(id) AND deleted_at IS NOT NULL
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: UpdateStaffMemberLastLogin :exec
UPDATE staff_members
SET last_login_at = sqlc.arg(last_login_at)
WHERE id = sqlc.arg(id);

-- name: ResetStaffMemberPassword :one
UPDATE staff_members
SET
    password_hash = sqlc.arg(password_hash),
    must_change_password = TRUE,
    temp_password_expires_at = sqlc.arg(temp_password_expires_at),
    reset_required_before_enable = FALSE,
    session_version = session_version + 1,
    updated_at = NOW()
WHERE id = sqlc.arg(id) AND deleted_at IS NULL
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: ChangeStaffMemberPassword :one
UPDATE staff_members
SET
    password_hash = sqlc.arg(password_hash),
    must_change_password = FALSE,
    temp_password_expires_at = NULL,
    session_version = session_version + 1,
    updated_at = NOW()
WHERE id = sqlc.arg(id)
    AND deleted_at IS NULL
    AND is_active = TRUE
    AND session_version = sqlc.arg(expected_session_version)
RETURNING
    id, email, display_name, password_hash, is_active,
    deleted_at, last_login_at, must_change_password, temp_password_expires_at,
    reset_required_before_enable, session_version, created_at, updated_at;

-- name: ListStaffMembers :many
SELECT
    sm.id, sm.email, sm.display_name, sm.password_hash, sm.is_active,
    sm.deleted_at, sm.last_login_at, sm.must_change_password, sm.temp_password_expires_at,
    sm.reset_required_before_enable, sm.session_version, sm.created_at, sm.updated_at
FROM staff_members sm
WHERE (
        (sqlc.arg(status_filter)::text = '' AND sm.deleted_at IS NULL)
        OR (sqlc.arg(status_filter)::text = 'active' AND sm.deleted_at IS NULL AND sm.is_active = TRUE)
        OR (sqlc.arg(status_filter)::text = 'disabled' AND sm.deleted_at IS NULL AND sm.is_active = FALSE)
        OR (sqlc.arg(status_filter)::text = 'deleted' AND sm.deleted_at IS NOT NULL)
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(sm.display_name) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(sm.email) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
    AND (
        sqlc.arg(role_filter)::text = ''
        OR EXISTS (
            SELECT 1
            FROM staff_member_roles smr
            INNER JOIN roles r ON r.id = smr.role_id
            WHERE smr.staff_member_id = sm.id AND r.name = sqlc.arg(role_filter)::text
        )
    )
ORDER BY sm.created_at DESC, sm.id DESC
LIMIT sqlc.arg(limit_count)::int
OFFSET sqlc.arg(offset_count)::int;

-- name: CountStaffMembers :one
SELECT COUNT(*)
FROM staff_members sm
WHERE (
        (sqlc.arg(status_filter)::text = '' AND sm.deleted_at IS NULL)
        OR (sqlc.arg(status_filter)::text = 'active' AND sm.deleted_at IS NULL AND sm.is_active = TRUE)
        OR (sqlc.arg(status_filter)::text = 'disabled' AND sm.deleted_at IS NULL AND sm.is_active = FALSE)
        OR (sqlc.arg(status_filter)::text = 'deleted' AND sm.deleted_at IS NOT NULL)
    )
    AND (
        sqlc.arg(search)::text = ''
        OR LOWER(sm.display_name) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
        OR LOWER(sm.email) LIKE '%' || LOWER(sqlc.arg(search)::text) || '%' ESCAPE '\'
    )
    AND (
        sqlc.arg(role_filter)::text = ''
        OR EXISTS (
            SELECT 1
            FROM staff_member_roles smr
            INNER JOIN roles r ON r.id = smr.role_id
            WHERE smr.staff_member_id = sm.id AND r.name = sqlc.arg(role_filter)::text
        )
    );

-- name: CountActiveAdministrators :one
SELECT COUNT(*)
FROM staff_members sm
WHERE sm.deleted_at IS NULL
    AND sm.is_active = TRUE
    AND EXISTS (
        SELECT 1
        FROM staff_member_roles smr
        INNER JOIN roles r ON r.id = smr.role_id
        WHERE smr.staff_member_id = sm.id AND r.name = 'administrator'
    );

-- name: AcquireStaffAdminLock :exec
SELECT pg_advisory_xact_lock(7249103824);

-- name: GetRoleByName :one
SELECT id, name, description
FROM roles
WHERE name = sqlc.arg(name);

-- name: AssignStaffMemberRole :exec
INSERT INTO staff_member_roles (staff_member_id, role_id)
VALUES (sqlc.arg(staff_member_id), sqlc.arg(role_id))
ON CONFLICT (staff_member_id, role_id) DO NOTHING;

-- name: ClearStaffMemberRoles :exec
DELETE FROM staff_member_roles
WHERE staff_member_id = sqlc.arg(staff_member_id);

-- name: InsertStaffAuditLog :one
INSERT INTO staff_audit_logs (id, actor_id, target_staff_member_id, action, metadata)
VALUES (
    sqlc.arg(id),
    sqlc.narg(actor_id),
    sqlc.arg(target_staff_member_id),
    sqlc.arg(action),
    sqlc.arg(metadata)
)
RETURNING id, actor_id, target_staff_member_id, action, metadata, created_at;

-- name: ListStaffAuditLogsByTarget :many
SELECT id, actor_id, target_staff_member_id, action, metadata, created_at
FROM staff_audit_logs
WHERE target_staff_member_id = sqlc.arg(target_staff_member_id)
ORDER BY created_at DESC, id DESC;
