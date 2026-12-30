# Public portal rules

Paths are relative to `apps/web/` unless marked as repository paths. Applies to `src/routes/_public/`, `src/components/portal/`, `src/features/portal/`, `src/features/*/public/`, and public-only features (`media`, `page-blocks`, `ppid`, `profile`, `services`, `transparency`).

## Architecture boundaries

- **Stateless primitives (`src/components/portal/`)**: houses `PortalPageHero`, `ResilientImage`, `Reveal`, `PortalModalFrame`, scroll-motion hooks, and `portal.css`. Must not import feature modules or routes (enforced by ESLint).
- **Portal shell (`src/features/portal/`)**: thin shell (`PortalShell`), navbar manager, landing-page composer, and global search aggregator. Non-portal domain features must not import `@/features/portal` (enforced by ESLint).

## Styling and theme

- **Portal theme scope**: public pages render inside `.portal-theme` (mounted by `PortalShell` in `src/routes/_public.tsx`, which loads `portal.css` and Google Fonts: `Bricolage Grotesque` display, `Plus Jakarta Sans` body, `IBM Plex Mono` mono).
- **Design tokens**: style with Tailwind CSS 4 using the `--color-portal-*` tokens defined in `src/app.css` (`bg-portal-bg`, `bg-portal-surface`, `bg-portal-elevated`, `text-portal-fg`, `text-portal-muted`, `text-portal-subtle`, `text-portal-accent`, etc.) and hairline borders (`border-white/10`, `border-white/15`). Keep admin semantic tokens (`bg-background`, `text-foreground`) and raw hex values out of portal components.
- **Visual language**: preserve the dark obsidian editorial layout — `max-w-[1440px]` containers, sharp corners, `font-display` headings, `font-mono` metadata/eyebrows, and `prefers-reduced-motion` support via `portal.css` motion classes and `Reveal`.

## Components

- Build UI from semantic HTML, Tailwind utilities, `@remixicon/react` icons, and `@/components/portal` primitives (`PortalPageHero` for page headers, `ResilientImage` for media with fallback, `Reveal` for scroll entrance, `PortalModalFrame` for modals).
- Keep `src/components/ui/**` (`shadcn/ui`) and admin `src/components/common/**` out of public portal code so the two design systems stay decoupled.

## Routing and copy

- Public routes under `src/routes/_public/` are SSR-enabled; keep SSR on so pages render with metadata and initial content.
- Pass typed navigation callbacks (`PortalNavigateFn`, `onOpenArticle`, `onOpenEvent`) from route files into feature pages rather than coupling feature components to router internals.
- Write public-facing copy, labels, and breadcrumbs in Indonesian (`Bahasa Indonesia`) matching existing portal pages.
