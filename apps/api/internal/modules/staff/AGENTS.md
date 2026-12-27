# Staff

Location: `internal/modules/staff/`

## Purpose

Manage the Staff Member directory, Roles, access lifecycle and administrator-issued
temporary passwords. The Auth module handles login and personal password changes.

## File Organization

- `handler.go` — Constructor, `requireAdmin`, `toStaffMemberDetail` and problem response helpers.
- `handler_query.go` — Read endpoints (`ListStaffMembers`, `GetStaffMember`).
- `handler_write.go` — Mutation endpoints (create, update, disable, enable, delete, restore, reset password).
- `domain.go` — Staff Member status, `NormalizeRoles`, the `Store` interface and domain errors.
- `service.go` — Input validation, self-action checks and `prepareTemporaryPassword`.
- `repo.go` — Constructor, `withTx`, row hydration, role replacement and shared lock/error helpers.
- `repo_query.go` — Read queries (`List`, `GetByID`, `GetByEmail`, role lookups).
- `repo_write.go` — Directory/account writes (`UpdateLastLogin`, `UpsertInput`, `UpsertWithRole`, `Create`, `Update`).
- `repo_lifecycle.go` — Access lifecycle transitions (`Disable`, `Enable`, `SoftDelete`, `Restore`).
- `repo_password.go` — Password mutations (`ResetPassword`, `ChangePassword`).
- `repo_audit.go` — Audit persistence and metadata filtering.

## Business Rules

- All Staff endpoints, including reads, call `requireAdmin`. `AuthenticateAdmin` reloads
  the actor, calls `ValidateSessionIdentity` and requires the administrator Role.
- Administrators cannot disable or delete themselves or reset their own password through Staff.
  `Repository.Update` also rejects changes to their own Roles after comparing normalized sets.
- Omitted Roles on update preserve assignments. An empty set is invalid.
  `NormalizeRoles` lowercases, trims, deduplicates and sorts the supplied Roles.
- Soft deletion disables access and reserves the case-insensitive email for the same identity.
  Restore leaves the Staff Member disabled with `ResetRequiredBeforeEnable` set.
  Run `ResetPassword` to clear that flag, then `Enable` to reactivate access.
- Create and administrator reset share password validation and hashing. Both require a
  password change and set expiry from `TempPasswordTTL` in `internal/platform/auth/policy.go`.
- Email or Role changes, disable, soft deletion and both password paths increment
  `session_version`. Display name changes, restore and enable leave it unchanged.

## Dependencies

- `cmd/api/main.go` wires `staffReaderAdapter` into Auth and supplies Staff identities
  to Articles, Events and Taxonomy through separate adapters.
- `db/queries/staff.sql` contains the state predicates and version increments.
  `ChangeStaffMemberPassword` requires an active, non-deleted row and the expected session version.
- With the API database pool, `withTx` keeps administrative writes, Role changes and
  `insertAuditTx` together. Use the callback's query handle for every step.
- Updates supplying Roles, `Disable` and `SoftDelete` acquire `AcquireStaffAdminLock`
  before locking the target row. Preserve this order across all three paths so
  `ensureNotLastActiveAdmin` can protect the last active administrator across concurrent requests.

## Change Impact Guide

| Change | Also Inspect |
|--------|--------------|
| Role removal or access loss | `CountActiveAdministrators`, `TestRepository_ConcurrentLastActiveAdminProtection` |
| Restore or enable | `EnableStaffMember`, `TestRepository_EnableRejectedAfterConcurrentDeleteAndRestore` |
| Credentials or sessions | `internal/modules/auth/service.go`, `handler_password_security_test.go` |
| Directory filters | Keep `ListStaffMembers` and `CountStaffMembers` predicates aligned |
| Audit fields | `sanitizeAuditMetadata`, `TestSanitizeAuditMetadata` in `domain_test.go` |

## Known Pitfalls

- The default list includes active and disabled Staff Members. Deleted records require
  the deleted filter, but ID and email lookups can still return them.
- Unchanged updates and repeated disable or enable calls skip audit writes and session bumps.
- `isSensitiveAuditKey` matches substrings in keys, including `password`, `secret`,
  `token` and `hash`. Keep secrets out of values even under innocuous keys.

## Agent Guidelines

- Search for the operation and its SQL query first. For permission audits, follow the
  actor from `requireAdmin` through the service to the repository's locked checks.
- Verify HTTP behavior in `handler_test.go` and transaction effects in `repo_test.go`.
  Trace shared identity changes through the adapters before changing access rules.
- Update this guide when Staff responsibilities, lifecycle rules or transaction boundaries change.
