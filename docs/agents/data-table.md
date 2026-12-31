# Data table implementation

Compose list views from the shared components in `apps/web/src/components/common/`: `DataTable`, `DataTableSubToolbar`, `TableActions`, and `FacetedFilterPill` (`filters/filter-pill.tsx`). Treat `apps/web/src/features/staff/` (`staff-management-page.tsx`, `staff-toolbar.tsx`, `staff-columns.tsx`) as the canonical reference.

## Placement

- Put list-level primary actions (e.g. Create) in `<HeaderActions>`.
- Put faceted filters in `subToolbar` via `<DataTableSubToolbar>`.
- Put row mutations in the trailing `actions` column via `<TableActions>`.
- Exception: an inline quick-adjust stepper (`-`/`+`) for a single numeric cell, such as Event seats, may live in that cell; every other or destructive row mutation still goes through `<TableActions>`.
- Pass `PAGE_SIZE_OPTIONS` from `@/lib/search-params` instead of hardcoding page sizes.

## Server pagination and search

- `DataTable` uses 0-based `pageIndex` and `onPageChange`, while URL/API params are 1-based `page`. Convert at the boundary: `pageIndex={page - 1}` and `onPageChange={(index) => goToPage(index + 1)}`.
- Setting `manualPagination={true}` also enables `manualFiltering`. Always pass controlled `searchValue` and `onSearchChange`, bridged to URL params with `useDebouncedSearchParam` (`@/hooks/use-debounced-search-param`).
- Reset `page: 1` whenever a filter or `pageSize` changes.
- Provide distinct `emptyMessage` copy when search or filters are active versus when the dataset is empty.

## Loading and error states

- On initial load (`query.isPending`), render a `<Skeleton>` placeholder instead of mounting `DataTable` so the empty state does not flash.
- On background refetches (`query.isFetching`), keep `DataTable` mounted and pass `isLoading={query.isFetching}` (shows the top progress bar and dims rows).
- On query errors, render a destructive `<Alert>` with a Retry button for transient failures (omit Retry for `401`/`403`).

## Filters (`subToolbar`)

- Wrap `FacetedFilterPill` controls in `<DataTableSubToolbar activeCount={activeFilterCount} onReset={clearAllFilters}>`.
- Count only the faceted filters in `activeCount` and clear only those filters in `onReset` (the search pill manages its own clear button).

## Columns and row actions

- Define columns in a feature factory (`get<Feature>Columns`) and memoize the result with `useMemo` in the page component.
- Mark client-searchable columns with `meta: { searchable: true }`; `searchableGlobalFilter` ignores columns without it.
- Set `meta: { customHeader: true }` (or pass a function `header`) when a column supplies its own header layout and should opt out of the default uppercase sort header.
- Keep `ColumnMeta.actionsMode` and `<TableActions mode>` matched: use `meta: { actions: true, actionsMode: 'fixed' }` with `mode="fixed"` for the hover/focus overlay gradient (relies on the row's `--row-bg` CSS variable), or `mode="normal"` for a standard trailing cell.
- `TableActions` defaults `maxVisible` to `3` and overflows the rest into a dropdown; pass `maxVisible={actions.length}` to show every row action inline. Clicks call `event.stopPropagation()`, so they are safe alongside `onRowClick`.

## Minimal wiring

```tsx
const [localSearch, setLocalSearch] = useDebouncedSearchParam(
  searchState.search,
  navigateSearch,
);
const columns = useMemo(
  () => getItemColumns({ onEdit, onDelete }),
  [onEdit, onDelete],
);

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
  emptyMessage={
    hasActiveFilters ? "No items match the current filters." : "No items found."
  }
  subToolbar={
    <DataTableSubToolbar
      activeCount={activeFilterCount}
      onReset={clearAllFilters}
    >
      <FacetedFilterPill /* ... */ />
    </DataTableSubToolbar>
  }
/>;
```
