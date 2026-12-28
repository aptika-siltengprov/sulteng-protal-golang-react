import { RiArrowDownLongLine, RiArrowUpDownLine, RiArrowUpLongLine } from '@remixicon/react';
import {
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type ColumnFiltersState,
	type Row,
	type RowData,
	type SortingState,
	type VisibilityState
} from '@tanstack/react-table';
import * as React from 'react';
import { DataTableEmptyState } from '@/components/common/data-table-empty-state';
import { DataTablePagination } from '@/components/common/data-table-pagination';
import { SearchFilterPill } from '@/components/common/filters/search-filter-pill';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

declare module '@tanstack/react-table' {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface ColumnMeta<TData extends RowData, TValue> {
		searchable?: boolean;
		actions?: boolean;
		actionsMode?: 'normal' | 'fixed';
		customHeader?: boolean;
	}
}

function searchableGlobalFilter<TData extends RowData>(
	row: Row<TData>,
	_columnId: string,
	value: unknown
): boolean {
	if (!value) return true;
	const needle = String(value).toLowerCase();
	return row.getAllCells().some((cell) => {
		if (!cell.column.columnDef.meta?.searchable) return false;
		const v = cell.getContext().getValue();
		if (v === null || v === undefined) return false;
		return String(v).toLowerCase().includes(needle);
	});
}

export interface DataTableProps<TData extends RowData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	toolbar?: React.ReactNode;
	subToolbar?: React.ReactNode;
	isLoading?: boolean;
	showSearch?: boolean;
	showPageSize?: boolean;
	disableSearch?: boolean;
	disablePageSize?: boolean;
	searchPlaceholder?: string;
	pageSizeOptions?: number[];
	pageSize?: number;
	manualPagination?: boolean;
	pageCount?: number;
	pageIndex?: number;
	onPageChange?: (pageIndex: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	totalRows?: number;
	searchValue?: string;
	onSearchChange?: (value: string) => void;
	onRowClick?: (row: TData) => void;
	emptyMessage?: string;
}

export function DataTable<TData extends RowData, TValue>({
	columns,
	data,
	toolbar,
	subToolbar,
	isLoading = false,
	showSearch = true,
	showPageSize = true,
	disableSearch = false,
	disablePageSize = false,
	searchPlaceholder = 'Search...',
	pageSizeOptions = [10, 25, 50, 100],
	pageSize = 10,
	manualPagination = false,
	pageCount,
	pageIndex,
	onPageChange,
	onPageSizeChange,
	totalRows,
	searchValue,
	onSearchChange,
	onRowClick,
	emptyMessage
}: DataTableProps<TData, TValue>) {
	const [sorting, setSorting] = React.useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
	const [clientPagination, setClientPagination] = React.useState({ pageIndex: 0, pageSize });
	const [prevPageSize, setPrevPageSize] = React.useState(pageSize);

	if (!manualPagination && pageSize !== prevPageSize) {
		setPrevPageSize(pageSize);
		setClientPagination((prev) => ({ ...prev, pageIndex: 0, pageSize }));
	}

	const isControlled = searchValue !== undefined;
	const [internalFilter, setInternalFilter] = React.useState('');
	const globalFilter = isControlled ? searchValue : internalFilter;

	const setGlobalFilter = React.useCallback(
		(v: string) => {
			if (isControlled) {
				onSearchChange?.(v);
			} else {
				setInternalFilter(v);
			}
		},
		[isControlled, onSearchChange]
	);

	const renderSearch = showSearch && !disableSearch;
	const hasToolbarRow = renderSearch || Boolean(subToolbar) || Boolean(toolbar);
	const renderPageSize =
		showPageSize && !disablePageSize && (!manualPagination || Boolean(onPageSizeChange));

	const table = useReactTable({
		data,
		columns,
		pageCount: manualPagination ? pageCount : undefined,
		manualPagination,
		manualFiltering: manualPagination,
		manualSorting: manualPagination,
		enableSorting: !manualPagination,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: !manualPagination ? getPaginationRowModel() : undefined,
		getSortedRowModel: !manualPagination ? getSortedRowModel() : undefined,
		getFilteredRowModel: getFilteredRowModel(),
		globalFilterFn: searchableGlobalFilter,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: !manualPagination ? setClientPagination : undefined,
		onGlobalFilterChange: (updater) => {
			const next = typeof updater === 'function' ? updater(globalFilter) : updater;
			setGlobalFilter(next);
		},
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			globalFilter,
			pagination: manualPagination ? { pageIndex: pageIndex ?? 0, pageSize } : clientPagination
		}
	});

	const handlePrevious = () => {
		if (manualPagination && onPageChange && pageIndex !== undefined) {
			onPageChange(pageIndex - 1);
		} else {
			table.previousPage();
		}
	};

	const handleNext = () => {
		if (manualPagination && onPageChange && pageIndex !== undefined) {
			onPageChange(pageIndex + 1);
		} else {
			table.nextPage();
		}
	};

	const handleFirst = () => {
		if (manualPagination && onPageChange) {
			onPageChange(0);
		} else {
			table.setPageIndex(0);
		}
	};

	const handleLast = () => {
		if (manualPagination && onPageChange && pageCount !== undefined) {
			onPageChange(pageCount - 1);
		} else {
			table.setPageIndex(table.getPageCount() - 1);
		}
	};

	const handleGoToPage = (page: number) => {
		if (manualPagination && onPageChange) {
			onPageChange(page - 1);
		} else {
			table.setPageIndex(page - 1);
		}
	};

	const handlePageSizeChange = (size: number) => {
		if (!manualPagination) {
			table.setPageSize(size);
		}
		onPageSizeChange?.(size);
	};

	const canPrevious =
		manualPagination && pageIndex !== undefined ? pageIndex > 0 : table.getCanPreviousPage();
	const canNext =
		manualPagination && pageIndex !== undefined && pageCount !== undefined
			? pageIndex < pageCount - 1
			: table.getCanNextPage();
	const currentPage =
		manualPagination && pageIndex !== undefined
			? pageIndex + 1
			: table.getState().pagination.pageIndex + 1;
	const maxPages = manualPagination
		? Math.max(pageCount ?? 1, 1)
		: Math.max(table.getPageCount(), 1);
	const rowsCount = manualPagination
		? (totalRows ?? data.length)
		: table.getFilteredRowModel().rows.length;

	const currentPageSize = table.getState().pagination.pageSize;

	return (
		<div className="space-y-4">
			{hasToolbarRow ? (
				<div className="flex flex-wrap items-center gap-2">
					{renderSearch ? (
						<SearchFilterPill
							value={globalFilter}
							onChange={setGlobalFilter}
							placeholder={searchPlaceholder}
						/>
					) : null}

					{subToolbar ? <div className="min-w-0 flex-1">{subToolbar}</div> : null}

					{toolbar ? <div className="ml-auto flex items-center gap-2">{toolbar}</div> : null}
				</div>
			) : null}

			<div data-slot="data-table" className="bg-card relative overflow-hidden rounded-md border">
				{isLoading ? (
					<div
						aria-hidden="true"
						className="bg-primary/20 absolute top-0 right-0 left-0 z-10 h-0.5 overflow-hidden"
					>
						<div className="bg-primary h-full w-full animate-pulse" />
					</div>
				) : null}
				<Table>
					<TableHeader className="bg-muted/50">
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => {
									const canSort = header.column.getCanSort();
									const sorted = header.column.getIsSorted();
									const SortIcon =
										sorted === 'asc'
											? RiArrowUpLongLine
											: sorted === 'desc'
												? RiArrowDownLongLine
												: RiArrowUpDownLine;
									const isActions = header.column.columnDef.meta?.actions;
									const isFixedActions =
										isActions && header.column.columnDef.meta?.actionsMode === 'fixed';
									const isCustomHeader =
										header.column.columnDef.meta?.customHeader ||
										typeof header.column.columnDef.header === 'function';
									const label = header.isPlaceholder ? null : isActions ? (
										<span className="sr-only">Actions</span>
									) : (
										flexRender(header.column.columnDef.header, header.getContext())
									);
									return (
										<TableHead
											key={header.id}
											className={cn(
												isFixedActions ? 'w-0 overflow-hidden border-0 p-0' : 'first:pl-4 last:pr-4'
											)}
										>
											{isCustomHeader ? (
												label
											) : canSort ? (
												<button
													type="button"
													onClick={header.column.getToggleSortingHandler()}
													className="group hover:text-foreground focus-visible:ring-ring/50 inline-flex cursor-pointer items-center gap-1 rounded-sm text-left text-xs font-medium tracking-wide uppercase transition-colors outline-none focus-visible:ring-1"
												>
													{label}
													<SortIcon
														className={cn(
															'size-3.5 shrink-0',
															sorted
																? 'text-foreground'
																: 'text-muted-foreground/60 group-hover:text-foreground'
														)}
													/>
												</button>
											) : (
												<span className="text-xs font-medium tracking-wide uppercase">{label}</span>
											)}
										</TableHead>
									);
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody className={cn(isLoading && 'opacity-60 transition-opacity duration-200')}>
						{table.getRowModel().rows.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									onClick={onRowClick ? () => onRowClick(row.original) : undefined}
									className={cn(
										'group bg-card hover:bg-muted has-aria-expanded:bg-muted data-[state=selected]:bg-muted [--row-bg:var(--card)] hover:[--row-bg:var(--muted)] has-aria-expanded:[--row-bg:var(--muted)] data-[state=selected]:[--row-bg:var(--muted)]',
										onRowClick && 'cursor-pointer'
									)}
								>
									{row.getVisibleCells().map((cell) => {
										const isActions = cell.column.columnDef.meta?.actions;
										const isFixedActions =
											isActions && cell.column.columnDef.meta?.actionsMode === 'fixed';

										return (
											<TableCell
												key={cell.id}
												className={cn(
													!isFixedActions && 'first:pl-4 last:pr-4',
													isActions &&
														(isFixedActions
															? 'relative w-0 overflow-visible border-0 p-0'
															: 'w-1 whitespace-nowrap')
												)}
											>
												{flexRender(cell.column.columnDef.cell, cell.getContext())}
											</TableCell>
										);
									})}
								</TableRow>
							))
						) : (
							<DataTableEmptyState colSpan={columns.length} message={emptyMessage} />
						)}
					</TableBody>
				</Table>
			</div>

			<DataTablePagination
				canPrevious={canPrevious}
				canNext={canNext}
				currentPage={currentPage}
				maxPages={maxPages}
				rowsCount={rowsCount}
				pageSize={currentPageSize}
				pageSizeOptions={pageSizeOptions}
				showPageSize={renderPageSize}
				onPrevious={handlePrevious}
				onNext={handleNext}
				onFirst={handleFirst}
				onLast={handleLast}
				onGoToPage={handleGoToPage}
				onPageSizeChange={handlePageSizeChange}
			/>
		</div>
	);
}
