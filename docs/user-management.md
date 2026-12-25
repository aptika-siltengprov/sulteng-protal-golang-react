# User Management

This design covers local password authentication during Beta. The English interface calls the page **User Management**. The domain term remains **Staff Member**.

## Directory

Only administrators can access the sidebar entry, the page at `/admin/users`, and its management API. Search by name or email, filter by Role and status, and paginate results.

The **Users** tab lists active and disabled Staff Members. The **Deleted** tab offers restoration as its only row action. Neither tab allows permanent deletion. Default to ten rows per page, newest created first.

Show initials, full name, and email together in the User column. Follow with Role badges, status (Active, Disabled, or Deleted), last login (or Never), creation date, and an actions dropdown.

Create and edit dialogs require a full name, a unique email, and at least one Role. Administrators can select multiple Roles from Administrator, Operator, and Editor. New Staff Members default to active and require a temporary password and confirmation.

Row actions include editing, resetting a password, disabling, enabling, and deleting. Confirm destructive actions. Administrators cannot disable or delete themselves, change their own Roles, or reset their own password through User Management. Another administrator must handle Role changes for them. Always preserve at least one active administrator.

Disabling suspends access until reactivation. Deletion removes the Staff Member from the current directory. Restoration returns the original record to Users in the Disabled state with its previous Roles. Require an administrator to reset the password after restoration before enabling access. Resetting the password leaves the Staff Member disabled until explicitly enabled. See [ADR-0005](adr/0005-preserve-staff-history-on-deletion.md).

## Passwords

On creation and reset, administrators can enter a temporary password or use **Generate password** to produce a random 16-character password meeting the Strong criteria. Provide a copy button for manual delivery. The temporary password expires after 24 hours. Until the Staff Member replaces it with a different password, block access to other application features. An administrator can issue a replacement after expiry.

Every Staff Member can change their password from their profile by entering the current password, a different new password, and confirmation.

For every new password, require at least eight characters, an uppercase letter, a lowercase letter, and a digit. Enforce these rules in the UI and API. Provide a visibility toggle, live checklist, and labeled strength bar. Apply the first matching row below. Allow submission from Fair upward when confirmation matches.

| Condition | Label | Color |
| --- | --- | --- |
| Any mandatory requirement missing | Weak | Red |
| At least 12 characters including a special character | Strong | Green |
| At least 12 characters | Good | Yellow-green |
| All other valid passwords | Fair | Orange |

## Sessions and accountability

Immediately revoke all affected sessions on disable, deletion, password reset, Role change, or email change. A display name change alone preserves sessions.

When a Staff Member changes their own password, keep the current session active and revoke all other sessions.

Record the actor, affected Staff Member, action, and timestamp for administrative actions. Exclude passwords and password hashes. A dedicated audit history page is deferred.
