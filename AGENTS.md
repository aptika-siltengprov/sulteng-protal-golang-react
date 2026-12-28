# Project rules

Before editing files under `apps/api/`, read `apps/api/AGENTS.md`. Before editing files under `apps/web/`, read `apps/web/AGENTS.md`. Apply both guides for changes spanning both apps.

## Code comments

Write self-explanatory code through clear names and small functions. Omit comments that restate *what* code does (including boilerplate JSDoc/GoDoc); add a brief comment only to explain a non-obvious *why* (invariant, workaround, security boundary). Ask the user first with the reason before adding a tooling directive (`//go:generate`, `//nolint`, `// eslint-disable-next-line`).

## Commands and verification

Run `make help` from the repository root for available targets. The `Makefile` is the source of truth.

Before reporting code changes complete, run `make lint && make test` and confirm every check passes. For changes confined to one app, use the scoped checks in its guide.

## API contract and generated code

Start API changes in `api/openapi.yaml`, then run `make gen` to synchronize Go stubs and TypeScript types. See `docs/adr/0001-modular-monolith-and-contract-first-api.md`. Never hand-edit generated files. Regenerate them from their sources.

## Commits

Use Conventional Commits: `<type>(<scope>): <imperative summary>` (omit `(<scope>)` when repo-wide).

- **Types**: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `ci`.
- **Scopes**: `api`, `web`, `db`, `openapi`, or a module name (e.g. `articles`, `auth`).
- **Subject**: lowercase imperative, no trailing period, ≤72 chars. Add a body only to explain *why*, and `Refs: <KEY>` or `Closes: <KEY>` in the footer when tied to a MeeAtWork Task.

## Reference docs

- **Stack boundary**: before adding dependencies or infrastructure, read `docs/STACK.md` to keep Beta scope separate from deferred Production components.
- **Domain docs**: before exploring or naming domain concepts, read `docs/agents/domain.md` (`GLOSSARY.md` + `docs/adr/`).
- **Issue tracker**: before creating, updating, fetching, or triaging issues, read `docs/agents/issue-tracker.md` (MeeAtWork Tasks via `meeatwork` skill, triage role mappings; ask before falling back to `.scratch/<feature>/`).
