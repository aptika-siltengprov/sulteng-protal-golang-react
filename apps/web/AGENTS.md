# Web frontend

Paths are relative to `apps/web/` unless marked as repository paths. Use `pnpm` for frontend commands and packages. For web-only changes, run `make lint-web test-web` from the repository root.

## Surface-specific rules

The web app has two distinct design systems and component sets. Read the matching guide from the repository root before editing UI, routes, or surface-specific feature code (read both for dual-surface changes):

- **Public portal** (`src/routes/_public/`, `src/components/portal/`, `src/features/portal/`, `src/features/*/public/`, or public-only features): read `docs/agents/web-public-portal.md`.
- **Admin dashboard & auth** (`src/routes/admin/`, auth routes, `src/components/ui/`, `src/components/common/`, `src/features/*/admin/`, or admin-only features): read `docs/agents/web-admin.md`.

## Generated files

Regenerate `src/lib/api/schema.d.ts` with `make gen` from the repository root and `src/routeTree.gen.ts` through Vite router codegen.

## State and effects (avoid `useEffect`)

Reach for React 19 and TanStack primitives instead of effects:

- **Derived values**: compute directly during render instead of syncing into `useState`.
- **Server data**: prefetch in TanStack Router `loader` via `context.queryClient.ensureQueryData(...)` and read with `useQuery`.
- **User actions**: run side effects in event handlers or `useMutation` callbacks.
- **State resets**: remount with a `key` prop when props or route params change.

Reserve `useEffect` strictly for synchronizing with an external non-React system (DOM APIs, browser subscriptions, third-party widgets) when none of the above applies.

## Domain feature structure

Organize domain code under `src/features/<domain>/` using names from the repository's `GLOSSARY.md` (see repository path `docs/adr/0003-domain-module-architecture.md`). Omit empty files for trivial features rather than creating pass-through boilerplate:

- **`model.ts` (and `model.*.ts`)**: pure domain types, Zod schemas, and helpers. Must not import React, TanStack, `@/lib/api`, or `@/routes`. Isolate static mock datasets in `model.mock.ts` until live endpoints exist.
- **`queries.ts`**: TanStack Query options and mutations wrapping `@/lib/api` (add only when wiring live API endpoints).
- **`index.ts`**: public entry point. External imports must target `@/features/<domain>` rather than internal files.
- **Dual-surface domains** (`articles`, `events`): keep `index.ts`, `model*.ts`, and `queries.ts` flat at the domain root and group UI components under `admin/` and `public/`.

Keep dependencies strictly one-way (`routes` -> `portal` -> domain features -> `components`/`lib`, and `articles` -> `events`). Keep extracted files private until an external caller needs them.

## Routes and components

- **Routes** own SSR, metadata, URL parsing, guards, redirects, loader dependencies, and navigation. Call feature permission helpers and prefetch with feature query options. Use the same search-to-query mapping in the loader and page so their defaults and query keys agree. Pass context, params, and navigation callbacks to the feature page. Layout routes compose the shell and outlet.
- **Feature pages** coordinate permissions, loading, errors, empty states, and actions. Extract columns, toolbars, and dialogs when they have independent behavior.
- **Forms** own the draft, field errors, and submission. Keep pure defaults, validation, and normalization in the feature model and API-specific mapping with the query or mutation. Group fields that change together, such as an Event's all-day toggle and time inputs.
- **Components** accept the values they render and callbacks for actions they emit. Keep state with its consumer or the nearest common owner when shared.
- **Rendering lists**: extract repeated JSX exceeding four lines per item into a dedicated item component. Keep iteration and keys in the parent. Colocate the component unless independent behavior or reuse warrants a separate file.

## When to split

Extract a responsibility when it changes independently, hides a workflow behind a simpler interface, or gives a repeated rule one owner. Keep related code together when the extraction would only forward props or require both files to change for the same reason. A local function may suffice.

- Extract a hook when callers can use its actions and results without coordinating the internal steps.
- Put shared rules in the domain that owns them. For example, Taxonomy can handle keeping attached archived Categories and Tags visible when editing Articles and Events. Each form still owns its submission.
- Split tests by observable workflow when setup differs. Keep navigation, permission, failure, and retry assertions with the workflow they verify.

During review, check state ownership, feature imports, and test coverage for affected outcomes. For each proposed split, name the responsibility, its new owner, and what becomes simpler for callers.

## Shared API client and stack

- **Typed API calls**: call backend endpoints through `apiClient` / `$api` in `src/lib/api/` (which handles browser same-origin `/api/*` and SSR `API_BASE_URL` centrally). Avoid raw `fetch` or hardcoded backend origins in routes and features.
- **Shared utilities**: validate with `zod`, format dates with `date-fns`, style with Tailwind CSS 4, and use `@remixicon/react` for icons.
