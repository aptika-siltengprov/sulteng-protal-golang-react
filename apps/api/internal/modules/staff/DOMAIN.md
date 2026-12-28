# Staff module

## Purpose

Manages Staff Member identities, Roles and access to the portal.

## Not responsible for

Login, logout and personal password changes (Auth).

## What it can do

- Create and update Staff Members and assign Roles.
- Disable, enable, delete and restore Staff Members.
- Issue temporary passwords and record administrative changes.

## Policy rules

- Always keep at least one active administrator, even during concurrent changes.\
  Why: Someone must retain access to manage Staff Members.\
  Test: `TestRepository_ConcurrentLastActiveAdminProtection`
- Soft deletion reserves the email for the original Staff Member.\
  Why: Historical records must keep pointing to the same person.\
  Test: `TestRepository_CreateEmailUniquenessAcrossAllStates`
- After restoration, reset the password before enabling access.\
  Why: Old credentials must not regain access.\
  Test: `TestRepository_ResetPasswordAfterRestoreAuditAndSessionRevocation`

## Connections

- Provides Auth with identity records, login recording and password updates.
- Provides identities and Roles to Articles, Events and Taxonomy.
