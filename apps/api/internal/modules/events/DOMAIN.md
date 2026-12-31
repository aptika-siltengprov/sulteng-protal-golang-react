# Events module

## Purpose

Manages scheduled Events and public cancellation notices.

## Not responsible for

Managing Categories and Tags (Taxonomy) or Staff Member Roles (Staff).

## What it can do

- Schedule Events and edit attendance details, metadata (`featured`, `feeLabel`, `regency`, `imageAlt`), seat counts, structured schedules (`rundown`, `speakers`, `requirements`, `benefits`), and optional linked Articles.
- Atomically adjust Event `registeredCount` via `POST /events/{id}/registered-count`.
- Publish, cancel, archive and restore Events.
- List public Events by timeframe, Category or Tag.
- Provide live published Events by IDs (`ListPublicByIDs`, filtering `archived_at IS NULL AND status = 'published'` to exclude draft, archived, and cancelled Events).

## Policy rules

- Publishing requires a venue for in-person Events, a URL for online Events and both for hybrid Events.\
  Why: Attendees need directions for each way to join.\
  Test: `TestEventsValidationAndSlugUniqueness`
- Cancelled Events remain public unless archived.\
  Why: People planning to attend still need the cancellation notice.\
  Test: `TestEventsLifecycleAndArchive`
- Event descriptions are limited to 256 KB raw UTF-8 bytes and sanitized server-side against a strict allowlist; empty markup normalizes to `null`.\
  Why: Protects public pages from XSS and keeps markup consistent with the editorial toolbar.\
  Test: `TestEventsRichTextSanitization`
- Keep existing archived Categories and Tags, but reject new assignments to them.\
  Why: Past classifications remain intact when an Event is edited.\
  Test: `TestEventsTaxonomyRulesAndUsageCounts`
- Seat counts enforce `capacity >= 0`, `registeredCount >= 0`, and `registeredCount <= capacity` when `capacity` is set; delta adjustments run atomically in SQL.\
  Why: Prevents overselling or negative counts under concurrent updates.\
  Test: `TestEventsExtendedFieldsAndSeatBounds`, `TestEventsAdjustRegisteredCount`, `TestValidateSeatCounts`
- Public endpoints populate `relatedArticle` only when the linked Article is published and non-archived; otherwise `null`.\
  Why: Draft or archived Articles must not leak through public Event responses.\
  Test: `TestPublicEventsRelatedArticleVisibility`

## Connections

- Uses Staff for identity and Roles, Taxonomy for Categories and Tags, and Articles for optional `relatedArticle` visibility hydration.
- Provides Taxonomy with usage counts, including archived Events.
- Provides Articles with live published Events via `ListPublicByIDs`.
