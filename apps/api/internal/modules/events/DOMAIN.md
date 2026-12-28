# Events module

## Purpose

Manages scheduled Events and public cancellation notices.

## Not responsible for

Managing Categories and Tags (Taxonomy) or Staff Member Roles (Staff).

## What it can do

- Schedule Events and edit attendance details.
- Publish, cancel, archive and restore Events.
- List public Events by timeframe, Category or Tag.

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

## Connections

- Uses Staff for identity and Roles and Taxonomy for Categories and Tags.
- Provides Taxonomy with usage counts, including archived Events.
