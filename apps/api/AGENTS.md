# Go backend

Applies to `gov-portal/api`. Read the nearest feature guide for local invariants.
Paths in backend guides are relative to `apps/api/` unless a filename is local to the module.

## Existing boundaries

- Follow ADR-0003. Each feature is a flat package in `internal/modules/`.
  Keep dependency wiring and adapters between modules in `cmd/api/`.
- Handlers translate OpenAPI requests, session identity and responses. Services coordinate
  domain rules through interfaces. Repositories map sqlc rows and own database transactions.
- Keep domain and service filenames within the `domain*.go` and `service*.go` conventions.
  The purity checks in `.golangci.yml` match the base files and underscore suffixes.
- Start contract changes at the repository root's `api/openapi.yaml` and query changes
  in `db/queries/`. Inspect `internal/gen/` only when the generated shape matters.

## Deciding whether to reorganize

Before moving code, classify the file by the cost of understanding and changing a workflow.

| Verdict | When to use it |
|---|---|
| KEEP | One cohesive responsibility is easy to navigate and audit. |
| SPLIT | Independent responsibilities change separately and have clear entry points. |
| REFACTOR | Branching, duplication or tangled dependencies obscure the rules even within one operation. |
| MERGE | Following tightly coupled logic across files costs more than keeping it together. |

Compare a typical edit with a full audit. Count the files, shared helpers and unrelated
code each requires. Check business boundaries, coupling, branching complexity and how
often a reader must switch files. Prefer a same-package split before adding a package.
Keep single-use helpers beside their caller unless a separate concern justifies extraction.

### Size signals

Use physical lines as prompts for review. Exclude generated files and judge tests
independently by scenario and fixture cohesion. Line count alone never warrants a split.

| LOC | Guidance |
|---|---|
| < 50 | Fine for an independent operation. |
| 50–250 | Preferred for focused implementations. |
| 250–350 | Generally healthy. |
| 350–500 | Review cohesion and responsibilities. |
| 500–800 | Look for useful splits. |
| > 800 | Identify a clear reason to keep the file together. |

## Naming future splits

These are options for existing work. Keep a layer in one file while it remains cohesive.
After a split, keep the type, constructor and shared dependencies in the base file.

- **Handlers** — Group related reads in `handler_query.go` and mutations in
  `handler_write.go`. Use a dedicated file such as `handler_publish.go` for substantial
  transport logic when a separate endpoint exists.
- **Services** — Group simple reads in `service_query.go`. Prefer `service_create.go`,
  `service_update.go`, `service_publish.go` or `service_schedule.go` for independent
  workflows. Keep closely related operations and their validation together.
- **Repositories** — Use `repo.go`, `repo_query.go`, `repo_write.go` and, where needed,
  `repo_report.go`. Isolate a complex query by concern. Keep a transaction and its
  ordering of locks, writes and side effects easy to trace together.
- **Middleware** — Prefer one responsibility per file in the existing platform package.
- **Types and validation** — Group models, errors and invariants by domain concern in
  `domain.go` or `domain_<concern>.go`. Keep transport mapping with handlers and use
  generated DTOs. Extract request, response or validation logic only when independently useful.
- **Tests** — Mirror production concerns where practical. Keep related cases together
  and extract reusable fixtures when they obscure scenarios or recur across suites.

Avoid one-function files by default, generic `utils.go` or `helpers.go`, and speculative
files. Add interfaces or layers only for real boundaries, never to meet a size target.

## Working efficiently

- Locate symbols, callers and tests first. Read only the relevant ranges for isolated edits.
- For audits, follow related operations together through shared validation, adapters and SQL.
  Check all callers before changing shared rules. Skip unrelated modules.
- When moving code, keep the typical edit local and the audit path predictable.
  Update the feature guide when responsibilities, file locations or critical rules change.
