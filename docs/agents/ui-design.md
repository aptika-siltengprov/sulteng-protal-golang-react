# Admin page layout

The layout in `apps/web/src/routes/admin.tsx` renders `AppHeader` and wraps the route outlet in `PageContent`. Both components live in `apps/web/src/components/common/app-shell/`.

## Page actions

Define top-right page actions inside `<HeaderActions>` in the page or feature component that owns their state and handlers. Keep controls that affect only a row or form beside that row or form.

```tsx
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Button } from '@/components/ui/button';

<HeaderActions>
	<Button onClick={onCreate}>Create article</Button>
</HeaderActions>
```

The shell provides `HeaderActionsProvider` and a single `HeaderActionsSlot`. The portal renders the buttons in that slot while their owner is mounted. Omit `HeaderActions` on pages without actions. Keep page-specific buttons out of `AppHeader`.

For example, the dashboard renders `SystemStatus`. Its Refresh button and query handler live together in `apps/web/src/components/system-status.tsx`. Search for `<HeaderActions>` to locate an existing button.

### Button size and priority

Use default-size buttons for page actions. Never use small or extra-small sizes. When actions are present, give the main action the primary style by omitting `variant` and `size` on `<Button>`.

| Actions | Header layout |
| --- | --- |
| 1 | Show the action as primary. |
| 2 | Show one primary button and one `variant="secondary"` button. |
| 3 or more | Keep only the primary action visible as a standalone button. Group all other actions in the icon-only dropdown. |

Use an icon-only ellipsis button for the dropdown trigger with `variant="secondary"`, `size="icon"`, and `aria-label="More actions"`. This matches the default button height.

## Breadcrumbs and headings

- Set `staticData.breadcrumb`, `staticData.title`, and optional `staticData.description` on the route. Breadcrumbs follow the matched route hierarchy. Parent crumbs are links.
- Return `breadcrumbLabel`, `headerTitle`, or `headerDescription` from the route loader to override the corresponding static value for dynamic content. See `apps/web/src/routes/admin/index.tsx`.
- The deepest match with a title or description supplies both fields. Let the header render the page heading once. Start content sections at `h2`.
- Keep essential instructions in the page body because the header hides the description on smaller screens.

## Content spacing

Return page sections as siblings in a fragment. Avoid nesting another `PageContent` or repeating page padding and width constraints. Change shared padding, maximum width, and section spacing in `page-content.tsx`. Keep section-specific grids and spacing local.

## Data tables

Compose list views from the shared components in `apps/web/src/components/common/`: `DataTable`, `DataTableSubToolbar`, `TableActions`, and `FacetedFilterPill` (`filters/filter-pill.tsx`). Treat `apps/web/src/features/staff/` (`staff-management-page.tsx`, `staff-toolbar.tsx`, `staff-columns.tsx`) as the canonical reference.

### Placement

- Put list-level primary actions (e.g. Create) in `<HeaderActions>`.
- Put faceted filters in `subToolbar` via `<DataTableSubToolbar>`.
- Put row mutations in the trailing `actions` column via `<TableActions>`.
- Pass `PAGE_SIZE_OPTIONS` from `@/lib/search-params` instead of hardcoding page sizes.

### Server pagination and search

- `DataTable` uses 0-based `pageIndex` and `onPageChange`, while URL/API params are 1-based `page`. Convert at the boundary: `pageIndex={page - 1}` and `onPageChange={(index) => goToPage(index + 1)}`.
- Setting `manualPagination={true}` also enables `manualFiltering`. Always pass controlled `searchValue` and `onSearchChange`, bridged to URL params with `useDebouncedSearchParam` (`@/hooks/use-debounced-search-param`).
- Reset `page: 1` whenever a filter or `pageSize` changes.
- Provide distinct `emptyMessage` copy when search or filters are active versus when the dataset is empty.

### Loading and error states

- On initial load (`query.isPending`), render a `<Skeleton>` placeholder instead of mounting `DataTable` so the empty state does not flash.
- On background refetches (`query.isFetching`), keep `DataTable` mounted and pass `isLoading={query.isFetching}` (shows the top progress bar and dims rows).
- On query errors, render a destructive `<Alert>` with a Retry button for transient failures (omit Retry for `401`/`403`).

### Filters (`subToolbar`)

- Wrap `FacetedFilterPill` controls in `<DataTableSubToolbar activeCount={activeFilterCount} onReset={clearAllFilters}>`.
- Count only the faceted filters in `activeCount` and clear only those filters in `onReset` (the search pill manages its own clear button).

### Columns and row actions

- Define columns in a feature factory (`get<Feature>Columns`) and memoize the result with `useMemo` in the page component.
- Mark client-searchable columns with `meta: { searchable: true }`; `searchableGlobalFilter` ignores columns without it.
- Set `meta: { customHeader: true }` (or pass a function `header`) when a column supplies its own header layout and should opt out of the default uppercase sort header.
- Keep `ColumnMeta.actionsMode` and `<TableActions mode>` matched: use `meta: { actions: true, actionsMode: 'fixed' }` with `mode="fixed"` for the hover/focus overlay gradient (relies on the row's `--row-bg` CSS variable), or `mode="normal"` for a standard trailing cell.
- `TableActions` defaults `maxVisible` to `3` and overflows the rest into a dropdown; pass `maxVisible={actions.length}` to show every row action inline. Clicks call `event.stopPropagation()`, so they are safe alongside `onRowClick`.

### Minimal wiring

```tsx
const [localSearch, setLocalSearch] = useDebouncedSearchParam(searchState.search, navigateSearch);
const columns = useMemo(() => getItemColumns({ onEdit, onDelete }), []);

<DataTable
	columns={columns}
	data={items}
	isLoading={query.isFetching}
	pageSize={pageSize}
	pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
	searchPlaceholder="Search by name"
	searchValue={localSearch}
	onSearchChange={setLocalSearch}
	manualPagination
	pageCount={totalPages}
	pageIndex={(data?.page ?? page) - 1}
	totalRows={totalItems}
	onPageChange={(index) => goToPage(index + 1)}
	onPageSizeChange={handlePageSizeChange}
	emptyMessage={hasActiveFilters ? 'No items match the current filters.' : 'No items found.'}
	subToolbar={
		<DataTableSubToolbar activeCount={activeFilterCount} onReset={clearAllFilters}>
			<FacetedFilterPill /* ... */ />
		</DataTableSubToolbar>
	}
/>
```
