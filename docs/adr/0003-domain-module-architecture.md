# Flat-file domain module architecture

We organize both backend (`apps/api`) and frontend (`apps/web`) around the domain concepts defined in `GLOSSARY.md` (`articles`, `events`, `staff`), using a flat-file layout inside each domain module rather than deeply nested layer subpackages.

## Context

`docs/adr/0001-modular-monolith-and-contract-first-api.md` established a modular monolith with `oapi-codegen` and `sqlc`. Without explicit boundary rules, generated HTTP DTOs and SQL row types tend to leak into business logic, and frontend routes accumulate domain logic that belongs across multiple pages.

## Decision

Both stacks organize feature code by domain concept with flat role-named files rather than layer subpackages (see `apps/api/AGENTS.md` and `apps/web/AGENTS.md` for the exact per-file import rules):

- **Backend (`apps/api/internal/modules/<domain>/`)**: single Go package per domain using `domain*.go`, `service*.go`, `repo*.go`, and `handler*.go` (omitting empty layers for simple endpoints like `health`). Strict OpenAPI handlers return generated RFC 9457 `*ApplicationProblemPlusJSONResponse` structs; router/middleware errors use `httpserver.WriteProblem`. Cross-module collaboration goes through narrow interfaces wired in `apps/api/internal/app` (delegated from `apps/api/cmd/api/main.go`) so `internal/modules/*` stay decoupled. As a pragmatic read-only exception, `navigation.sql` and `settings.sql` may `LEFT JOIN staff_members` solely to resolve `updated_by_display_name` for audit metadata without adding a cross-module staff lookup round-trip.
- **Frontend (`apps/web/src/features/<domain>/`)**: domain-oriented modules aligned with `GLOSSARY.md` (`articles`, `events`, `services`, `ppid`, `transparency`, `media`, `profile`, `page-blocks`, `auth`, `staff`, `taxonomy`, and the slim `portal` shell). Keep `index.ts`, `model*.ts`, and `queries.ts` flat at the domain root so framework-free model lint globs apply uniformly; dual-surface domains (`articles`, `events`) group UI components into `admin/` and `public/` subdirectories. Stateless public UI primitives (`PortalPageHero`, `ResilientImage`, `Reveal`, scroll-motion hooks, and `portal.css`) live in `src/components/portal/` with zero feature imports, and `portal` owns only the public shell, navbar manager, landing-page composition, and cross-domain search aggregator. Dependencies stay strictly one-way (`routes` -> `portal` -> domain features -> `components`/`lib`, and `articles` -> `events`).

## Considered Options

- **Subpackages per layer (`domain/`, `app/`, `adapter/`)**: Stronger compiler separation per module, but adds package-naming boilerplate and extra mapping packages for a Beta-sized team.
- **Domain logic inside `src/routes/`**: Simpler for single-page features, but breaks down once a domain (such as **Article** or **Event**) is shared across public pages and Admin CMS routes.

## Consequences

- Layer purity is enforced automatically in `make lint` via `depguard` in `apps/api/.golangci.yml` and `no-restricted-imports` in `apps/web/eslint.config.js`.
- New files in a backend module must follow the `domain*.go` / `service*.go` / `repo*.go` / `handler*.go` naming convention so linter file globs apply.
