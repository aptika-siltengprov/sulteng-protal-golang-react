# Split Public Portal into Domain Modules

Status: ready-for-agent

## Problem Statement

The entire public-facing government portal currently lives inside a single monolithic frontend feature module (`portal`, ~103 files and ~28k lines) that accounts for roughly three-quarters of all frontend feature code. Because every public page and subsystem sits inside one folder:

- **Canonical domains are split in two:** **Articles** and **Events** exist in separate admin-only feature modules while their public views and models are duplicated inside `portal`, contradicting the repository's domain-module architecture and making future API integration painful.
- **Unrelated state is coupled in a root god-context:** A single root provider wraps every public route and mixes shell concerns (active route, text scale, navigation) with unrelated feature state (**Service Ticket** submissions, **Event** registrations, **Page Block** composer documents, global search routing, and five detail modals).
- **Encapsulation rules are bypassed:** Because all public sub-features live under `portal`, internal files freely cross-import one another, bypassing the automated feature-boundary lint checks that protect the rest of the web application.
- **Adding or maintaining a public feature has high cognitive load:** Maintainers working on a single domain (such as **Public Service** discovery, **Public Information Request (PPID)** workflows, or **Transparency Record** views) must navigate a massive mixed tree and reason about global shell state.

## Solution

Refactor the monolithic `portal` feature into domain-oriented frontend modules aligned with the repository's domain glossary—even while the newly extracted civic domains continue using mock data—while shrinking `portal` into a thin public shell, navigation chrome, home composition, and cross-domain search aggregator.

- Unify **Articles** and **Events** so each domain owns both its admin management UI and its public portal UI under one domain module.
- Extract six standalone mock-backed domains (**Public Service** (`services`), **Public Information Request (PPID)** & **Service Ticket** (`ppid`), **Transparency Record** (`transparency`), **Media Item** (`media`), **Agency Profile** (`profile`), and **Page Block** (`page-blocks`)), each isolating its seed data in a dedicated mock model file.
- Delete the global portal context and global modal registry completely: keep shell state local to the public shell, move domain state into domain-local stores, move detail modals into their owning domains with URL search-param deep-links, and pass navigation callbacks from public routes.
- Extract stateless shared public UI primitives into a dedicated shared public UI layer and enforce the strictly acyclic one-way dependency graph automatically via ESLint.

## User Stories

1. As a frontend developer, I want the public portal split into canonical domain modules matching the glossary, so that I can locate and modify a domain's logic and UI without navigating a 100-file monolith.
2. As a frontend developer, I want **Articles** to contain both admin CMS views and public news/article detail views inside one domain module, so that article models, formatting, and future public API queries live in one place.
3. As a frontend developer, I want **Events** to contain both admin CMS views and public event catalog/detail/registration views inside one domain module, so that event scheduling, calendar export, and future public API queries share one owner.
4. As a frontend developer, I want dual-surface domains (**Articles** and **Events**) to group UI into `admin` and `public` areas while keeping domain models, queries, and public entry points at the domain root, so that admin and public UI stay visually organized without breaking model-purity lint checks.
5. As a frontend developer, I want **Public Service** (`services`), **Public Information Request (PPID)** (`ppid`), **Transparency Record** (`transparency`), **Media Item** (`media`), **Agency Profile** (`profile`), and **Page Block** (`page-blocks`) to each be top-level domain modules even while using mock data, so that domain boundaries are established early and ready for incremental backend integration.
6. As a frontend developer, I want each mock-backed domain to isolate its static seed datasets in a dedicated mock model module, so that replacing mock data with typed API queries later is a localized swap.
7. As a frontend developer, I want `portal` shrunk to only the public shell, customizable navbar manager, landing-page composition, and global search aggregator, so that shell concerns are cleanly separated from domain features.
8. As a frontend developer, I want stateless public UI primitives (page hero, resilient image, reveal animation, scroll-motion hooks, and portal theme stylesheet) to live in a shared public UI layer that never imports feature modules, so that every domain can reuse them without creating circular dependencies with `portal`.
9. As a frontend developer, I want the global portal context deleted completely, so that pages no longer implicitly depend on a monolithic provider for navigation, modals, or unrelated feature state.
10. As a frontend developer, I want public routes to pass navigation callbacks into feature pages, so that public routes follow the same one-way dependency pattern already used by admin routes.
11. As a frontend developer, I want automated ESLint rules preventing the shared public UI layer from importing any feature module and preventing non-portal feature domains from importing `portal`, so that circular dependencies cannot silently creep back in.
12. As a frontend developer, I want all cross-feature imports (such as `portal` reading domain widgets/search data, or `articles` embedding **Event** blocks) to go exclusively through each domain's public entry point, so that internal refactors stay safe.
13. As a citizen visiting the landing page, I want the hero spotlight carousel, daily essentials, priority **Public Service** cards, civic gateways, upcoming **Event** highlights, and latest **Article** and **Media Item** sections to work identically after the refactor, so that my experience is uninterrupted.
14. As a citizen using Global Search on the landing page, I want selecting a **Public Service**, **Transparency Record** (JDIH regulation, APBD sector, UMKM product), or **Public Information Request (PPID)** document result to navigate directly to the corresponding domain page with that item's detail modal already open, so that I land in the right context with a shareable URL.
15. As a citizen clicking a Priority **Public Service** card on the landing page, I want to be taken to the **Public Service** page with that service's detail modal open (including its interactive document checklist), so that I can inspect requirements and continue browsing related services.
16. As a citizen viewing a URL-opened detail modal on the **Public Service**, **Transparency Record**, **Public Information Request (PPID)**, or **Media Item** page, I want closing the modal via the close button, Escape key, or backdrop click to clear the URL query parameter cleanly, so that refreshing or sharing the page does not unexpectedly reopen the modal.
17. As a citizen toggling normal (`A`) and large (`A+`) text scale in the trust/alert bar, I want the scale attribute applied locally on the public portal wrapper without mutating global document state or leaking into `/login` and `/admin`, so that accessibility preferences stay isolated to the public portal.
18. As a citizen submitting a **Public Information Request (PPID)** or anonymous SP4N-LAPOR! complaint and receiving a **Service Ticket** code, I want that ticket to remain searchable in the ticket tracker if I navigate to another public page and return during the same session, so that I do not lose my confirmation state.
19. As a citizen registering for an **Event** on the event detail page, I want my registration record to persist if I navigate away and return during the same session, so that my registration confirmation remains visible.
20. As a citizen or evaluator browsing the **Page Block** catalog and clicking "Add to Dynamic Page", I want the newly added block to appear immediately when navigating to the dynamic page composer and persist across reloads via `localStorage`, so that block composition works seamlessly without a global portal provider.
21. As a citizen reading an **Article** detail page that contains an embedded **Event** block, I want to view live event capacity stats, download an `.ics` calendar file, and navigate to the full **Event** detail page, so that cross-domain article-to-event flows continue working smoothly.
22. As a citizen browsing the news and participation page, I want to filter **Articles**, view upcoming regional **Event** agenda highlights, and participate in Raperda policy consultations without regression, so that all existing news and participation workflows remain intact.
23. As a citizen browsing **Transparency Records**, I want to filter JDIH regulations, inspect APBD sector breakdowns, download Satu Data CSV files, and view UMKM product details in domain-owned modals, so that transparency workflows remain complete and self-contained.
24. As a citizen browsing **Media Items**, I want to filter activity photos and videos by kind and topic and deep-link to a specific photo or video via URL search parameters, so that media sharing continues to work as before.
25. As a citizen browsing the **Agency Profile** page, I want to explore leadership, vision, Regional Agency (OPD) directory filters, offline MPP service counters, and privacy notices without regression, so that institutional information remains accessible.
26. As a **Staff Member** using the Admin CMS for **Articles** and **Events**, I want all existing admin listing, filtering, creation, editing, archiving, restoration, and permission checks to remain completely unaffected by the public domain unification, so that editorial operations are never disrupted.
27. As an engineering maintainer or AI agent, I want ADR-0003 and the web frontend engineering guide updated to document the dual-surface domain layout and public shell/primitives boundary, so that future features follow the new convention consistently.

## Implementation Decisions

### Domain Map & Ownership

- Organize the web frontend around 12 top-level feature domains:
  - **Unified dual-surface domains (Admin + Public):** `articles` and `events`.
  - **Existing domains (unchanged):** `auth`, `staff`, and `taxonomy`.
  - **New mock-backed domains extracted from `portal`:** `services` (**Public Service**), `ppid` (**Public Information Request (PPID)** & **Service Ticket**), `transparency` (**Transparency Record**), `media` (**Media Item**), `profile` (**Agency Profile**), and `page-blocks` (**Page Block**).
  - **Slimmed shell & composition domain:** `portal` (owns only the public shell, header/navbar variants & menu manager, footer, trust/alert bar, landing-page composition, hero spotlight, and cross-domain global search aggregator).
- Keep `Policy Consultation` (`Uji Publik Raperda`) inside `articles` and the `UMKM` catalog inside `transparency` for this refactor to avoid creating tiny single-section domains. Move regional agenda data and its detail modal under `events` so scheduled public activities have a single domain owner.

### Internal Module Layout & Dual-Surface Convention

- For dual-surface domains (`articles` and `events`), keep the public entry point, domain model modules, and query modules flat at the domain root so existing framework-free model lint globs continue to apply automatically, and group UI components into `admin` and `public` subdirectories.
- For single-surface mock-backed domains (`services`, `ppid`, `transparency`, `media`, `profile`, `page-blocks`), keep files flat at the domain root (or minimally organized) with a single public entry point.
- Keep mock datasets isolated in a dedicated mock model file per domain (`model.mock`) and imported directly by each domain's components for now. Do not wrap static mock arrays in artificial asynchronous TanStack Query hooks during this structural refactor; add `queries` per domain only when wiring live backend endpoints.

### Shared Public UI Layer & Deletion of Global Context

- Move stateless public UI primitives (`PortalPageHero`, `ResilientImage`, `Reveal`, scroll-motion hooks, and the isolated portal theme stylesheet) into a dedicated shared public UI component layer (`components/portal`) that has zero imports from any feature module.
- Delete the global `PortalContext` and `PortalProvider` completely:
  - Keep `textScale` (`normal` | `large`) as local component state inside `PortalShell` alongside the existing `useSyncExternalStore` navbar variant/menu state.
  - Pass route navigation callbacks (`onNavigate`, `onOpenArticle`, `onOpenEvent`, `onOpenPpidRequest`, etc.) from public route components into domain pages instead of reading them from context.
  - Keep the public layout route responsible for mounting `PortalShell`, injecting isolated portal fonts/CSS in route head metadata, and handling top-level shell navigation.

### Modals, URL Deep-Links, and Domain-Local Stores

- Delete the centralized global modal registry (`portal-modals`) from `portal`.
- Move each detail modal into its owning domain (`ServiceDetailModal` in `services`, `RegulationDetailModal` + `UmkmDetailModal` + APBD sector document modal in `transparency`, `PpidDocumentPreviewModal` in `ppid`, `AgendaDetailModal` in `events`, and existing photo/video modals in `media`).
- Replace cross-page modal triggers (from landing-page Priority Services and Global Search) with URL search-param deep-links validated by each target route's search schema (following the existing `/media?video=...` & `/media?photo=...` pattern):
  - `/layanan?service=<id>` opens the matching **Public Service** detail modal.
  - `/transparansi?reg=<id>`, `/transparansi?sector=<id>`, and `/transparansi?umkm=<id>` open the matching **Transparency Record** modal.
  - `/ppid?doc=<id>` opens the matching **Public Information Request (PPID)** document preview modal (alongside the existing `?type=<requestType>` preselection param).
  - Closing any URL-opened modal clears its corresponding search param via route navigation.
- Preserve cross-route and in-session state without a root context using lightweight `useSyncExternalStore` modules inside their owning domains:
  - `page-blocks`: `localStorage`-backed external store for the dynamic page document so adding a block on `/blok` immediately reflects on `/halaman`.
  - `ppid`: in-memory external store for **Service Tickets** (initialized from seed tickets, with an explicit reset helper for test isolation).
  - `events`: in-memory external store for **Event** registrations (initialized empty, with an explicit reset helper for test isolation).

### Acyclic Dependency Graph & Automated Guardrails

- Enforce a strictly one-way, acyclic dependency graph:
  - Routes (`routes/_public/*`) compose `portal` (shell) and domain feature pages.
  - `portal` may import read-only public widgets and searchable datasets from public domain entry points (`articles`, `events`, `services`, `ppid`, `transparency`, `media`, `profile`).
  - `articles` may import public **Event** helpers/data from `events` (for embedded event blocks and the regional agenda sidebar).
  - No non-portal domain may import `portal`, and `events` must not import `articles`.
  - The shared public UI primitives layer (`components/portal`) must not import any feature module.
- Add ESLint `no-restricted-imports` rules to enforce both new boundaries (`components/portal` cannot import features; non-portal features cannot import `portal`) alongside the existing feature-encapsulation (`@/features/*/*`) and framework-free model checks.

### Documentation & Phased Rollout

- Update ADR-0003 in place to document the dual-surface (`admin` / `public`) UI grouping inside shared frontend domains and the `components/portal` + slim `portal` shell seam, and reflect the same guidance in the web frontend agent guide. (Canonical glossary terms for all six new domains are already recorded in `GLOSSARY.md`.)
- Execute the refactor in four independently green phases (passing web lint and tests after each phase):
  1. Extract shared public UI primitives (`components/portal`), add ESLint boundary rules, and update ADR-0003 & the web frontend guide.
  2. Extract the six standalone mock-backed domains (`page-blocks`, `profile`, `media`, `services`, `ppid`, `transparency`) with domain-owned modals, URL search-param deep-links, and domain-local stores.
  3. Unify `events` (`admin` + `public`) and `articles` (`admin` + `public`), moving regional agenda under `events` and wiring public routes.
  4. Delete `PortalContext` and the global modal registry, slim `portal` down to Shell + Navbar Manager + Home + Global Search, and run full web lint and test verification.

## Testing Decisions

### What Makes a Good Test

- Test observable user and system behavior through public interfaces—rendered headings, accessible roles/labels, URL transitions, dialog open/close behavior, form validation, ticket/registration persistence across route changes, and pure domain rule outputs—never internal component state, private helpers, or folder structure.

### Testing Seams

1. **Primary seam (full public router + shell integration):** Reuse the existing `renderPortalApp(initialEntry)` test helper, which mounts the real TanStack Router `routeTree`, `QueryClientProvider`, `PortalShell`, and public routes.
   - All 11 existing public route integration suites (landing page, profile, services, news, article detail, events, media, transparency, PPID, dynamic page composer, and block catalog) plus the existing admin route test suites for **Articles** and **Events** verify end-to-end behavior across the refactor.
   - Reset the domain-local stores (`ppid` tickets, `events` registrations) and `localStorage` (`page-blocks`, navbar menus) in test cleanup so tests remain isolated after removing `PortalProvider`.
   - Update the landing-page Global Search and Priority **Public Service** test assertions to verify URL-driven deep-linking to `/layanan?service=<id>` and clean search-param clearing when closing the modal via Escape or backdrop click.
2. **Pure domain model seam (unit tests):** Relocate the existing framework-free model unit test suites (`model`, `model.article-blocks`, `model.events`, `model.page-blocks`, `model.nav-menu`, `model.scroll`) into their owning domain modules and test each domain's exported pure functions directly without React or DOM setup.
3. **Static architecture seam (lint):** Verify via `make lint-web` that the new ESLint `no-restricted-imports` rules pass across the entire web app and catch forbidden imports (`components/portal` → features, non-portal features → `portal`, internal deep imports `@/features/*/*`, and framework imports in `model*.ts`).

### Prior Art

- Existing public route integration tests (`routes/_public/-*.test.tsx`) built on `renderPortalApp`.
- Existing admin route tests for **Articles** and **Events** (`routes/admin/articles/-index.test.tsx`, `routes/admin/events/-index.test.tsx`).
- Existing pure model unit tests (`features/articles/model.test.ts`, `features/events/model.test.ts`, `features/portal/model*.test.ts`).

## Out of Scope

- Wiring mock-backed public domains (`services`, `ppid`, `transparency`, `media`, `profile`, `page-blocks`) or public **Articles** / **Events** views to live backend API endpoints (this spec is a structural domain split; API wiring is a separate follow-up).
- Adding or modifying backend Go modules, database migrations, or the OpenAPI contract.
- Redesigning public portal visual styling, layout, copy, or theme tokens.
- Splitting `Policy Consultation` out of `articles` or `UMKM` out of `transparency` into separate domains.
- Introducing a separate frontend app or splitting admin and public into top-level `admin_*` vs `portal_*` domains.
- Wrapping static mock datasets in artificial asynchronous TanStack Query hooks before real APIs exist.

## Further Notes

- Canonical domain terms for **Public Service**, **Public Information Request (PPID)**, **Service Ticket**, **Transparency Record**, **Media Item**, **Agency Profile**, and **Page Block** have already been added to `GLOSSARY.md`.
- Once the refactor is complete, each newly extracted domain is ready to add `queries` and swap out `model.mock` independently when its corresponding backend endpoints are implemented.
