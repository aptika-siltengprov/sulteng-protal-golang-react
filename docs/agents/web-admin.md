# Admin dashboard rules

Paths are relative to `apps/web/` unless marked as repository paths. Applies to `src/routes/admin/`, auth routes (`src/routes/login.tsx`, `src/routes/forgot-password.tsx`, `src/routes/change-password.tsx`), `src/components/ui/`, `src/components/common/`, `src/features/*/admin/`, and admin-only features (`auth`, `staff`, `taxonomy`).

## Detailed admin guides

Read the applicable guides from the repository root (use both for admin pages with tables):

- Before creating or editing admin pages or the shared app shell, read `docs/agents/ui-design.md` for `<HeaderActions>`, button priority, breadcrumbs, headings, and content spacing.
- Before implementing or changing `DataTable` or a list view that uses it, read `docs/agents/data-table.md` for pagination, search, filters, sub-toolbars, loading, error and empty states, columns, and row actions.

## Shell and routing

- Admin and auth routes run client-only (`ssr: false`, see repository path `docs/adr/0004-selective-ssr-for-admin-and-auth-routes.md`) inside the session-guarded `src/routes/admin.tsx` layout (`AppSidebar`, `AppHeader`, `PageContent`, `HeaderActionsProvider`).
- Write admin UI copy, labels, and messages in English matching existing management pages.

## Styling and components

- **Semantic tokens**: style with Tailwind CSS 4 using the semantic CSS tokens in `src/app.css` (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-card`, `text-destructive`, etc., with `Manrope` / `Figtree` fonts). Keep `.portal-theme` and `--color-portal-*` tokens out of admin code, except inside scoped live preview wrappers (`data-portal-preview="true"`) on `/admin/navigation`, the admin article preview panel, and the admin event preview panel.
- **Generated `shadcn/ui` primitives**: manage `src/components/ui/**` exclusively through the `shadcn` CLI.
- **Use `shadcn/ui` cleanly**: prefer built-in `variant` and `size` props over ad-hoc visual overrides on interactive primitives. Apply layout and container adjustments through utility classes or wrapper elements where needed.
- **Form fields**: use `FormField` from `@/components/common/forms` by default for supported controls. Use custom controls for specialized appearance, layout, or behavior. Extend `FormField` for reusable needs and keep feature-specific customization local.
- **Shared admin primitives**: reuse `src/components/common/` (`app-shell/`, `forms/`, `filters/`, `rich-text/`, `DataTable`, `UserAvatar`) rather than reimplementing admin patterns per feature.
