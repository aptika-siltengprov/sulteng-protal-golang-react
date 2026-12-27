# Taxonomy

Location: `internal/modules/taxonomy/`

## Purpose

Manage content-specific Categories and shared Tags. Articles and Events own the
assignments and supply usage counts for display and deletion checks.

## File Organization

- `handler.go` — `Handler`, `NewHandler`, `authenticate`, `requireManager` and
  shared problem helpers.
- `handler_category.go` — Category endpoints, DTO mappers and `notFoundProblem`.
- `handler_tag.go` — Tag endpoints (including inline creation), DTO mappers and
  `tagNotFoundProblem`.
- `domain.go` and `domain_tag.go` — Role checks, usage contracts and entity types.
- `service.go` — `Service`, `NewService`, `Authenticate`, Category workflows and
  shared normalization. `service_tag.go` reuses `normalizeUpdatePatch` for Tag edits.
- `repo.go` and `repo_tag.go` — SQL mapping, conflict handling and shared savepoint logic.

## Business Rules

- `CanManageTaxonomy` requires administrator or operator access. Managers create
  Categories and update, archive, restore or delete either entity.
  `CreateTag` calls `authenticate` directly, so editors can create Tags inline.
- Internal lists default to active entries. Archived detail and list filters that
  include archived entries require manager access.
- Category content type cannot change. Category slugs are unique per content type.
  Tag slugs are globally unique among Tags. Archiving keeps the slug reserved.
- Creation derives an omitted slug from the name. Renaming alone preserves the slug.
  Preserve omitted fields through normalization and SQL patches.
- Archive retains existing assignments. Delete checks usage first and rejects linked
  entries. Article and Event services enforce restrictions on new assignments.

## Dependencies

- `cmd/api/main.go` wires `compositeUsageChecker` to both content repositories.
  Their queries count links across all statuses, including archived content.
  Passing nil to `NewService` selects `ZeroUsageChecker`.
- The usage check and delete are separate calls. Both Category and Tag delete paths
  map foreign key violations to in-use errors if a link appears after the check.
- `withSavepoint` uses a savepoint only with an existing pgx transaction. This keeps
  a handled constraint violation from aborting the caller's entire transaction.

## Change Impact Guide

| Change | Also Inspect |
|---|---|
| Archive visibility | Public list and slug handlers, `db/queries/taxonomy.sql` and both content readers |
| Usage or deletion | `db/queries/articles.sql`, `db/queries/events.sql` and `TestArticlesTaxonomyAndCombinedUsage` |
| Slugs or patch semantics | Both service files and concurrent patch tests in `handler_test.go` and `handler_tag_test.go` |

## Known Pitfalls

- Public lists show active entries only. Public slug lookups still resolve archived
  Categories and Tags. Both handler suites explicitly exercise this distinction.
- Usage counts are fetched after creation. With the API pool, a count error can
  reach the caller after the new entry has been stored.

## Agent Guidelines

- Compare Category and Tag handlers before changing permissions. Preserve the
  intentional difference between their creation paths.
- For assignment changes, trace `validateCategory` and `validateTags` in both
  Articles and Events. Verify combined counts in `internal/modules/articles/handler_test.go`.
