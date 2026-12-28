# Go Backend

Paths are relative to `apps/api/` unless marked as repository paths. Run Make targets from the repository root.

## Tooling and database changes

- Install pinned Go tools in the repository root’s `.bin/` with `make tools`. Invoke `sqlc`, `goose`, `oapi-codegen`, `air`, and `golangci-lint` through Make targets only.
- Put schema changes in Goose migrations under `db/migrations/`. Define explicit SQL in `db/queries/*.sql` for `sqlc` and run `make gen` after query edits. Do not introduce an ORM.
- Inspect generated files in `internal/gen/` only when generated shapes matter.

## Architecture & Priorities

Priority order: **correctness → business rule integrity → high cohesion / low coupling → readability → maintainability → testability → consistency → ease of navigation**.

- **Flat feature packages (ADR-0003):** Use one package per feature in `internal/modules/<feature>/` using the repository’s `GLOSSARY.md`. Keep cross-module adapters in `cmd/api/`. No subpackages (`handlers/`, `services/`, `repositories/`, `helpers/`) just to group files.
- **Hybrid, progressive organization:** Start simple CRUD with grouped base files (`domain.go`, `handler.go`, `service.go`, `repo.go`), skip unneeded layers. Split by responsibility as complexity grows.
- **Independent layer granularity:** Split handler, service, repo independently. No forced matching filenames across layers or identical layouts across modules.
- Wire dependencies explicitly in `cmd/api/main.go`. Avoid DI containers and mutable package-level state.
- Modules must never import another module’s repository or query its tables directly.
- Use `internal/platform/session` (`*scs.SessionManager`) for sessions and `internal/platform/storage.Storage` for uploads. Keep future identity-provider verification behind an interface so production providers can replace Beta implementations in isolation (ADR-0002).

## File Naming & Layer Boundaries

Use `<layer>_<responsibility>.go` (lowercase `snake_case`, layer first). Keep structs, constructors, shared deps in base file (`domain.go`, `handler.go`, `service.go`, `repo.go`).

- **Linter-enforced prefixes:** Keep domain/service files in `domain.go` / `domain_*.go` and `service.go` / `service_*.go` so `.golangci.yml` `depguard` purity rules apply. Keep `repo.go` / `repo_*.go` across modules.
- **Avoid:** generic files (`utils.go`, `helpers.go`, `common.go`, `misc.go`), numbered files (`service_1.go`), one-function files, premature interfaces mirroring single concrete type.

| Layer | Base & Split Examples | Owns | Must Not Contain |
|---|---|---|---|
| **Domain** | `domain.go`, `domain_<concern>.go` | Pure entities, value objects, invariants, sentinel/typed errors (`errors.Is`/`errors.As`), small consumer interfaces including repository contracts | `net/http`, `pgx`, `internal/gen/db`, `internal/gen/openapi` |
| **Handler** | `handler.go`, `handler_query.go`, `handler_write.go`, `handler_publish.go`, `handler_import.go`, `handler_export.go` | Implement `openapi.StrictServerInterface`, bind and validate input formats, extract auth/context, map between `internal/gen/openapi` DTOs and domain types, call services | Business rules, direct DB, transactions, complex processing |
| **Service** | `service.go`, `service_query.go`, `service_create.go`, `service_update.go`, `service_delete.go`, `service_publish.go`, `service_schedule.go`, `service_validation.go` | Business rules, authorization, ownership, workflows and state transitions using only domain types, repository interfaces and `internal/platform/` abstractions | HTTP types, status codes, raw SQL, `pgx`, `internal/gen/db`, `internal/gen/openapi` |
| **Repository** | `repo.go`, `repo_query.go`, `repo_write.go`, `repo_search.go`, `repo_stats.go`, `repo_bulk.go`, `repo_<concern>.go` | Map between `internal/gen/db` models and domain types, run `sqlc` queries, filter/sort/pagination, row hydration, DB error map (no raw DB errors to clients), transactions (`withTx`) with clear lock/write order | HTTP logic, business orchestration, unrelated authz |
| **Platform / Middleware** | `internal/platform/<pkg>/` | One responsibility per file in existing platform pkgs | Feature business rules |

Map domain errors to generated RFC 9457 `*ApplicationProblemPlusJSONResponse` responses in strict handlers. Use `httpserver.WriteProblem` for router and middleware errors.

## Splitting Criteria & Size Heuristics

Split when file has multiple independent responsibilities/workflows, complex validation/tx coordination, heavy standalone query, independently changing parts, or hard navigation.

Keep grouped when ops are simple CRUD, small/closely related, share tight tx/lock order, or split adds jump cost without cohesion gain.

| LOC | Review Signal (exclude `internal/gen/`; judge tests by scenario/fixture cohesion) |
|---|---|
| `< 100` | OK for focused responsibility |
| `100–300` | Manageable |
| `300–500` | Review cohesion + responsibilities |
| `> 500` | Strong refactor candidate |
| `> 800` | Prioritize structural review |

Heuristics only, not hard caps: never split for LOC alone, never merge unrelated concerns for min size.

## Shared Logic & Reuse

- Single source of truth for shared business rules (e.g. `service_publish.go` + `service_schedule.go` share `validatePublish()`; extract `service_publish_validation.go` only when large).
- Keep private helpers beside primary caller; prefer package-private symbols, minimal exported API.
- Extract shared pkg only for real cross-module need; keep deps acyclic.

## Testing Organization

- Keep tests beside code (`*_test.go`), align filenames to responsibilities where practical (`service_create_test.go`, `repo_query_test.go`, `handler_write_test.go`).
- Test business rules without HTTP; use table-driven tests where clear; cover success, failure, edge cases.
- Scope shared fixtures/harnesses to relevant tests; move reusable helpers to `test_helpers_test.go` (or base `*_test.go`) when setup obscures scenarios or repeats.

## Module-Level `DOMAIN.md`

Keep a short guide for complex modules. Simple CRUD can rely on this file.
Use five sections: Purpose, Not responsible for, What it can do, Policy rules, and Connections.
For each key policy, explain why it matters and name a relevant test when available.
Update the guide when responsibilities, capabilities, policies or connections change. Keep shared engineering rules here.

## Agent Workflow & Refactoring

1. **Before edit:** Read the module’s `DOMAIN.md` if present, find layer, locate symbols/callers/shared rules, pick existing vs new file, list affected tests.
2. **During edit:** Follow module layout, make smallest cohesive scoped edit, reuse helpers, skip unrelated refactors or mechanical CRUD splits.
3. **Refactoring existing files:** Separate moves from logic changes. Preserve behavior, signatures where possible, tx/lock boundaries, error semantics, authz/validation, public contracts. Run tests before + after; no style-only rewrites.
4. **After edit:** For API-only changes, run `make lint-api test-api`. For all changes, check duplicate rules + pkg deps, update module `DOMAIN.md` if the domain changed, report unverified items.
