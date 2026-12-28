# Auth module

## Purpose

Verifies credentials and manages Staff Member sessions.

## Not responsible for

Managing identities, Roles or administrator-issued password resets (Staff).

## What it can do

- Log in, check the current session and log out.
- Change a personal password, including a required first change.

## Policy rules

- Return the same login error for unknown, disabled or deleted identities and wrong passwords.\
  Why: The response should not reveal whether an email is registered.\
  Test: `TestPostAuthLogin_InvalidCredentialsIdentical401`
- Renew the session token at login.\
  Why: A token known before login must not grant access afterward.\
  Test: `TestPostAuthLogin_RenewsSessionToken`
- End the session if the Staff Member has been disabled.\
  Why: An existing session must not bypass an access suspension.\
  Test: `TestGetAuthMe_DeactivatedAfterLoginDestroysSession`

## Connections

- Uses Staff to read identities, record logins and save password changes.
- Uses the shared session manager to store sessions in PostgreSQL.
