# Events

Location: `internal/modules/events/`

## Purpose

Manage scheduled Events, attendance details and cancellation notices. Public discovery
combines publication status, archive state and time filters.

## File Organization

- `domain.go` — Status, attendance and timeframe constants, errors, entities, filters/inputs, `UpdatePatch`, consumer interfaces, and `NormalizeSlug`/`validateTimezone`/`validateHTTPURL`.
- `handler.go` — `Handler`, `requireEditor`, request/response mapping (`toOptionalString`, `parseOptionalTime`, `toEventListDTO`, `toEventDTO`, `toTaxonomyRefDTO`), and RFC 9457 problem helpers.
- `handler_query.go` — Admin and public read endpoints (`ListEvents`, `GetEvent`, `ListPublicEvents`, `GetPublicEventBySlug`).
- `handler_write.go` — Admin write endpoints (`CreateEvent`, `UpdateEvent`, `ArchiveEvent`, `RestoreEvent`).
- `service.go` — `Service`, `Authenticate`, shared validation (`validateCategory`, `validateTags`, `validateURLs`, `validatePublishRequirements`), and pagination/dedupe helpers.
- `service_query.go` — `GetByID`, `GetPublicBySlug`, `ListAdmin`, `ListPublic`, and taxonomy hydration (`hydrateOne`, `hydrateMany`).
- `service_write.go` — `Create`, `Update`, `Archive`, and `Restore` workflows.
- `repo.go` — `Repository`, `withTx`, `replaceTags`, row hydration (`hydrate`), and `mapPGError`.
- `repo_query.go` — Taxonomy usage counts, `GetByID`, `GetPublicBySlug`, `ListAdmin`, and `ListPublic`.
- `repo_write.go` — `Create`, `Update`, `Archive`, and `Restore` persistence.

## Business Rules

- `CanManageEvents` permits administrators and editors. Management is independent
  of the creator. Public reads include unarchived published and cancelled Events.
- Creation defaults to draft and in-person attendance. An end time may equal the
  start time. Validate the resulting pair even when only one timestamp changes.
- `validatePublishRequirements` requires a venue name for in-person attendance,
  an online URL for online attendance and both for hybrid attendance.
  `validateURLs` also checks supplied URLs on draft and cancelled Events.
- Creation accepts cancelled status directly. Cancellation sets `CancelledAt` and
  permits a reason. An explicit draft or published status clears both cancellation fields.
- Publication sets `PublishedAt` when missing. Subsequent cancellation or a return
  to draft preserves the earlier publication timestamp.
- Archive preserves status. Restore before changing status. Restoring a cancelled
  Event makes the notice publicly visible again.
- Only Event Categories qualify. Existing archived Category and Tag links may remain,
  but `validateCategory` and `validateTags` reject new archived assignments.

## Dependencies

- `cmd/api/main.go` supplies `eventsStaffAuthAdapter` and `eventsTaxonomyAdapter`.
  Event usage counts feed Taxonomy even when the Event is archived.
- With the API pool, `withTx` commits Event changes together with `replaceTags`
  when replacing links. Taxonomy validation and response hydration occur outside it.

## Change Impact Guide

| Change | Also Inspect |
|---|---|
| Cancellation or archive | `Create`, `Update`, `GetPublicEventBySlug` and `TestEventsLifecycleAndArchive` |
| Time filters | `CountPublicEvents` and `ListPublicEvents` in `db/queries/events.sql` |
| Attendance fields | `validateURLs`, `validatePublishRequirements`, patch flags and `toEventDTO` |

## Known Pitfalls

- Public lists default to all timeframes in `ListPublic`. SQL compares the end time
  (start when absent) with database time. Equality counts as upcoming, so an ongoing
  Event can appear there. Upcoming sorts by start ascending, other timeframes descending.
- A cancelled Event may have no publication timestamp. Filtering on that timestamp
  alone would hide valid notices.

## Agent Guidelines

- Audit cancellation alongside publication and public discovery. Check `TestPublicEventsEndpoints`
  in `handler_test.go` as well as lifecycle tests.
- For partial updates, compare the merged Event used for validation with the fields
  actually set on `UpdatePatch`, especially timestamps and cancellation details.
