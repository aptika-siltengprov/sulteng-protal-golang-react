# Articles

Location: `internal/modules/articles/`

## Purpose

Manage editorial content and public Article discovery. Publishing is part of creation
and update. Archive and restore control visibility independently of editorial status.

## File Organization

- `handler.go` — `Handler`, `NewHandler`, `requireEditor`, DTO mappers and shared helpers.
- `handler_query.go` — Admin and public read endpoints (`ListArticles`, `GetArticle`, `ListPublicArticles`, `GetPublicArticleBySlug`).
- `handler_write.go` — Write endpoints (`CreateArticle`, `UpdateArticle`, `ArchiveArticle`, `RestoreArticle`).
- `domain.go` — `CanManageArticles`, `NormalizeSlug`, `UpdatePatch` and reader interfaces.
- `service.go` — `Service`, `NewService`, `Authenticate`, taxonomy/publish validation and pagination helpers.
- `service_query.go` — Read workflows (`GetByID`, `GetPublicBySlug`, `ListAdmin`, `ListPublic`) and response hydration.
- `service_write.go` — Write workflows (`Create`, `Update`, `Archive`, `Restore`).
- `repo.go` — `Repository`, `NewRepository`, `withTx`, `replaceTags`, `hydrate` and `mapPGError`.
- `repo_query.go` — Read queries and taxonomy usage counts (`CountBy*`, `GetByID`, `GetPublicBySlug`, `ListAdmin`, `ListPublic`).
- `repo_write.go` — Persistence writes (`Create`, `Update`, `Archive`, `Restore`).

## Business Rules

- Admin reads and writes pass through `requireEditor`. Administrators and editors can
  manage Articles regardless of creator. The actor supplies attribution on writes.
- Creation defaults to draft and derives the slug from the title if the slug is absent
  or blank. Renaming alone preserves the slug. Archived Articles still reserve their slug.
- `validatePublishRequirements` checks the resulting Article on create and update.
  Published Articles require a nonblank body, including on edits that omit status.
- Publishing sets `PublishedAt` only if absent. Returning to draft preserves it.
  Public queries require published status and no archive timestamp.
- Archived Articles must be restored before changing status. Restoring a published
  Article makes it public again without a separate publish operation.
- `validateCategory` accepts Article Categories only. Archived Categories and Tags
  may be retained on an existing Article but cannot be newly assigned.

## Dependencies

- `cmd/api/main.go` connects `articlesStaffAuthAdapter` and `articlesTaxonomyAdapter`.
  Taxonomy also consumes Article usage counts, including archived content.
- With the API pool, `withTx` groups the Article write and `replaceTags`.
  Taxonomy validation precedes that transaction and `hydrateOne` follows the store call.

## Change Impact Guide

| Change | Also Inspect |
|---|---|
| Visibility or publication time | `GetPublicArticleBySlug`, `CountPublicArticles` and `ListPublicArticles` in `db/queries/articles.sql` |
| Nullable fields | `toOptionalString`, `UpdatePatch`, SQL field-presence flags and `toArticleDTO` |
| Taxonomy links | `validateTags`, `hydrateMany` and `TestArticlesTaxonomyAndCombinedUsage` |

## Known Pitfalls

- Omitted Tag IDs preserve links. An explicit empty list sets `TagIDsSet` and clears them.
- Unknown Category or Tag slugs return an empty public list. Missing Article detail returns a lookup error.
- Public ordering uses publication time first. Republishing an older Article can leave it below newer ones.

## Agent Guidelines

- Trace status edits through both write paths and archive/restore before changing visibility.
- In `handler_test.go`, pair `TestArticlesLifecycleAndValidation` with
  `TestArticlesListFilteringOrderingAndPagination` for publication changes.
