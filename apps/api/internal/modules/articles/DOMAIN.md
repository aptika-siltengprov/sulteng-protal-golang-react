# Articles module

## Purpose

Manages Articles from draft through publication and archiving.

## Not responsible for

Managing Categories and Tags (Taxonomy) or Staff Member Roles (Staff).

## What it can do

- Create and edit Articles, assign Categories and Tags, and publish or return to draft.
- Archive and restore Articles.
- List and display public Articles.

## Policy rules

- Only administrators and editors can manage Articles.\
  Why: Editorial access depends on Role, regardless of who wrote the Article.\
  Test: `TestArticlesRBAC`
- A Published Article must have visible text in its body after HTML sanitization, even after an edit.\
  Why: Readers should never open an empty Article, and empty markup like `<p><br></p>` must not bypass validation.\
  Test: `TestArticlesLifecycleAndValidation`, `TestArticlesRichTextSanitization`
- Article bodies are limited to 256 KB raw UTF-8 bytes and sanitized server-side against a strict allowlist; empty markup normalizes to `null`.\
  Why: Protects public pages from XSS and keeps markup consistent with the editorial toolbar.\
  Test: `TestArticlesRichTextSanitization`
- Archiving hides an Article but preserves its status. Restore it before changing status.\
  Why: Restoring a Published Article makes it public again immediately.\
  Test: `TestArticlesLifecycleAndValidation`

## Connections

- Uses Staff for identity and Roles and Taxonomy for Categories and Tags.
- Provides Taxonomy with usage counts, including archived Articles.
