# Authentication

Location: `internal/modules/auth/`

## Purpose

Verify credentials, manage the current session and handle personal password changes.
Staff owns identity persistence, administrator resets and access lifecycle changes.

## File Organization

- `domain.go` — `StaffRecord` and the `StaffReader`, `LoginRecorder` and `PasswordChanger` interfaces.
- `service.go` — `Login`, `CurrentStaff` and `ChangePassword` validate the current Staff record.
- `handler.go` — Session renewal, persistence, expiry, destruction and HTTP error mapping.

## Business Rules

- Login normalizes email. Unknown identities and missing hashes run `VerifyDummy`.
  Wrong credentials, disabled Staff Members and deleted Staff Members share the
  invalid-credentials response. Expired temporary passwords have a distinct error.
- `PostAuthLogin` renews the session token. A required password change overrides
  the stay-logged-in request and caps the session at the earlier of the ordinary
  session deadline and the temporary password expiry.
- `GetAuthMe` reloads the identity through `CurrentStaff`. The handler checks the
  session deadline and compares the stored version when the record version is positive.
- `ChangePassword` checks the current password unless a forced change is pending.
  Both paths apply `ValidatePasswordPolicy` and reject reuse of the existing password.
- After a successful change, `PostAuthChangePassword` renews the token, stores the
  updated positive version and refreshes an existing expiry cap. Logout destroys the session.

## Dependencies

- `cmd/api/main.go` supplies `staffReaderAdapter` for reads, login recording and changes.
  `ChangeStaffMemberPassword` in `db/queries/staff.sql` checks the expected version
  on an active, non-deleted row, replaces the hash, clears the forced-change flag
  and temporary expiry, and increments the version.
- `internal/platform/session/session.go` configures SCS with PostgreSQL.
  `internal/platform/auth/identity.go` gates access to protected feature operations.

## Change Impact Guide

| Change | Also Inspect |
|---|---|
| Login failures | `TestPostAuthLogin_InvalidCredentialsIdentical401` and `TestAuthLogin_UpdateLastLoginErrorDoesNotIssueSessionCookie` |
| Version checks | `TestPostAuthChangePassword_RejectsConcurrentSessionVersionBump` and Staff password writes |
| Expiry or persistence | `ExpiresAtKey`, `internal/platform/session/auth.go` and Staff temporary password tests |

## Known Pitfalls

- Login recording runs before token renewal. A recorder error stops session issuance.
- Persistent login removes `ExpiresAtKey`. The SCS manager still has its own lifetime.
- The database password write precedes token renewal. A renewal error can occur
  after the password and session version have changed.

## Agent Guidelines

- Audit login, current identity and password change together when changing expiry logic.
  Compare the Auth checks with `ValidateSessionIdentity` used by protected modules.
- Pair `handler_test.go` with `internal/modules/staff/handler_password_security_test.go`
  for forced changes, expiry and revocation across devices.
