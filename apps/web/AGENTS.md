# Web frontend

Paths are relative to `apps/web/` unless marked as repository paths. Use `pnpm` for frontend commands and packages. For web-only changes, run `make lint-web test-web` from the repository root.

## Generated files

- Regenerate `src/lib/api/schema.d.ts` with `make gen` from the repository root and `src/routeTree.gen.ts` through Vite router codegen.
- Manage `src/components/ui/**` exclusively through the shadcn CLI.

## State and effects (avoid `useEffect`)

Reach for React 19 and TanStack primitives instead of effects:

- **Derived values**: compute directly during render instead of syncing into `useState`.
- **Server data**: prefetch in TanStack Router `loader` via `context.queryClient.ensureQueryData(...)` and read with `useQuery`.
- **User actions**: run side effects in event handlers or `useMutation` callbacks.
- **State resets**: remount with a `key` prop when props or route params change.

Reserve `useEffect` strictly for synchronizing with an external non-React system (DOM APIs, browser subscriptions, third-party widgets) when none of the above applies.

## Domain feature structure

Organize domain code in flat files under `src/features/<domain>/` using names from the repository’s `GLOSSARY.md` (see repository path `docs/adr/0003-domain-module-architecture.md`). Omit empty files for trivial features rather than creating pass-through boilerplate:

- **`model.ts` (and `model.*.ts`)**: pure domain types, Zod schemas, and helpers. Must not import React, TanStack, `@/lib/api`, or `@/routes`.
- **`queries.ts`**: TanStack Query options and mutations wrapping `@/lib/api`.
- **`index.ts`**: public entry point. External imports must target `@/features/<domain>` rather than internal files.
- **Thin routes (`src/routes/`)**: keep route files limited to route definitions, `loader` prefetching, and composing feature components. Dependency flow is one-way: `routes` -> `features` -> `lib`.

## API client and stack

- **Typed API calls**: call backend endpoints through `apiClient` / `$api` in `src/lib/api/` (which handles browser same-origin `/api/*` and SSR `API_BASE_URL` centrally). Avoid raw `fetch` or hardcoded backend origins in routes and features.
- **UI and utilities**: validate with `zod`, format dates with `date-fns`, style with Tailwind CSS 4 + `shadcn/ui`, and use `@remixicon/react` for icons.
- **Use `shadcn/ui` cleanly**: prefer built-in `variant` and `size` props over ad-hoc visual overrides on interactive primitives. Apply layout and container adjustments through utility classes or wrapper elements where needed.

## Admin UI and data tables

Read the applicable guides from the repository root. Use both for admin pages with tables.

- Before creating or editing admin pages or the shared app shell, read `docs/agents/ui-design.md` for page actions, breadcrumbs, headings, and spacing.
- Before implementing or changing `DataTable` or a list view that uses it, read `docs/agents/data-table.md` for pagination, search, filters, sub-toolbars, loading, error and empty states, columns, and row actions.
