import { RiAddLine, RiErrorWarningLine } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { DataTable } from '@/components/common/data-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageTaxonomy, type StaffMember } from '@/features/auth';
import { useDebouncedSearchParam } from '@/hooks/use-debounced-search-param';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { PAGE_SIZE_OPTIONS } from '@/lib/search-params';
import { getCategoryColumns } from './category-columns';
import { CategoryFormDialog } from './category-form-dialog';
import { CategoryToolbar } from './category-toolbar';
import { ConfirmTaxonomyActionDialog } from './confirm-taxonomy-action-dialog';
import { DEFAULT_PAGE_SIZE, type CategoryDirectorySearch, type TaxonomyActionKind } from './model';
import {
	TaxonomyApiError,
	archiveCategoryMutationOptions,
	deleteCategoryMutationOptions,
	listCategoriesQueryOptions,
	restoreCategoryMutationOptions,
	taxonomyKeys,
	type Category,
	type ListCategoriesParams
} from './queries';

export interface CategoryManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	search?: CategoryDirectorySearch;
	onSearchChange?: (opts: {
		search: (prev: CategoryDirectorySearch) => CategoryDirectorySearch;
	}) => void;
	onSessionExpired?: () => void;
}

export function CategoryManagementPage({
	currentStaff,
	client = defaultApiClient,
	search: controlledSearch,
	onSearchChange,
	onSessionExpired
}: CategoryManagementPageProps) {
	const queryClient = useQueryClient();
	const [internalSearch, setInternalSearch] = useState<CategoryDirectorySearch>({});
	const [createOpen, setCreateOpen] = useState(false);
	const [editTarget, setEditTarget] = useState<Category | null>(null);
	const [confirmAction, setConfirmAction] = useState<{
		kind: TaxonomyActionKind;
		category: Category;
	} | null>(null);

	const archiveMutation = useMutation(archiveCategoryMutationOptions(client));
	const restoreMutation = useMutation(restoreCategoryMutationOptions(client));
	const deleteMutation = useMutation(deleteCategoryMutationOptions(client));

	const searchState = controlledSearch ?? internalSearch;
	const navigateSearch = useCallback(
		(opts: { search: (prev: CategoryDirectorySearch) => CategoryDirectorySearch }) => {
			if (onSearchChange) {
				onSearchChange(opts);
			} else {
				setInternalSearch((prev) => opts.search(prev));
			}
		},
		[onSearchChange]
	);

	const [localSearch, setLocalSearch] = useDebouncedSearchParam(searchState.search, navigateSearch);

	const allowed = canManageTaxonomy(currentStaff.roles);
	const pageSize = searchState.pageSize ?? DEFAULT_PAGE_SIZE;

	const params: ListCategoriesParams = {
		contentType: searchState.contentType,
		status: searchState.status ?? 'all',
		search: searchState.search?.trim() || undefined
	};

	const baseOptions = listCategoriesQueryOptions(params, client);
	const categoriesQuery = useQuery({
		...baseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await baseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const columns = useMemo(
		() =>
			getCategoryColumns({
				onEdit: setEditTarget,
				onConfirmAction: (kind, category) => setConfirmAction({ kind, category })
			}),
		[]
	);

	if (!allowed) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					An administrator or operator Role is required to view or manage Categories.
				</AlertDescription>
			</Alert>
		);
	}

	const items = categoriesQuery.data?.items ?? [];
	const error = categoriesQuery.error instanceof TaxonomyApiError ? categoriesQuery.error : null;

	const activeFilterCount = (searchState.contentType ? 1 : 0) + (searchState.status ? 1 : 0);
	const hasActiveFilters = Boolean(searchState.search?.trim()) || activeFilterCount > 0;

	const setFilter = <K extends keyof CategoryDirectorySearch>(
		key: K,
		value: CategoryDirectorySearch[K]
	) => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				[key]: value || undefined,
				page: 1
			})
		});
	};

	const clearAllFilters = () => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				contentType: undefined,
				status: undefined,
				page: 1
			})
		});
	};

	const handlePageSizeChange = (nextPageSize: number) => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				pageSize: nextPageSize,
				page: 1
			})
		});
	};

	const emptyMessage = hasActiveFilters
		? 'No Categories match the current search and filters.'
		: 'No Categories found.';

	function refreshCategories() {
		void queryClient.invalidateQueries({ queryKey: taxonomyKeys.categories() });
	}

	return (
		<>
			<HeaderActions>
				<Button type="button" onClick={() => setCreateOpen(true)}>
					<RiAddLine data-icon="inline-start" />
					Add category
				</Button>
			</HeaderActions>

			<section className="flex flex-col gap-4">
				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>
							{error.status === 403 ? 'Access denied' : 'Unable to load categories'}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>{error.message}</span>
							{error.status !== 403 && error.status !== 401 ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => void categoriesQuery.refetch()}
								>
									Retry
								</Button>
							) : null}
						</AlertDescription>
					</Alert>
				) : null}

				{categoriesQuery.isPending ? (
					<div className="border" aria-busy="true" aria-label="Loading categories">
						<div className="flex flex-col gap-3 p-4">
							{Array.from({ length: 5 }).map((_, index) => (
								<div key={index} className="flex items-center gap-3">
									<Skeleton className="h-4 w-48" />
									<Skeleton className="h-4 w-32" />
									<Skeleton className="h-4 w-20" />
									<Skeleton className="ml-auto h-4 w-16" />
								</div>
							))}
						</div>
					</div>
				) : null}

				{!categoriesQuery.isPending && !error ? (
					<DataTable
						columns={columns}
						data={items}
						isLoading={categoriesQuery.isFetching}
						pageSize={pageSize}
						pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
						searchPlaceholder="Search by name or slug"
						searchValue={localSearch}
						onSearchChange={setLocalSearch}
						onPageSizeChange={handlePageSizeChange}
						emptyMessage={emptyMessage}
						subToolbar={
							<CategoryToolbar
								search={searchState}
								activeFilterCount={activeFilterCount}
								setFilter={setFilter}
								clearAllFilters={clearAllFilters}
							/>
						}
					/>
				) : null}
			</section>

			{createOpen ? (
				<CategoryFormDialog
					key="create"
					mode="create"
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setCreateOpen(false);
						}
					}}
					onSaved={refreshCategories}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{editTarget ? (
				<CategoryFormDialog
					key={`edit-${editTarget.id}`}
					mode="edit"
					category={editTarget}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setEditTarget(null);
						}
					}}
					onSaved={refreshCategories}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{confirmAction ? (
				<ConfirmTaxonomyActionDialog
					key={`${confirmAction.kind}-${confirmAction.category.id}`}
					kind={confirmAction.kind}
					entityLabel="Category"
					name={confirmAction.category.name}
					onConfirm={async () => {
						const { kind, category } = confirmAction;
						if (kind === 'archive') {
							await archiveMutation.mutateAsync(category.id);
						} else if (kind === 'restore') {
							await restoreMutation.mutateAsync(category.id);
						} else {
							await deleteMutation.mutateAsync(category.id);
						}
					}}
					onOpenChange={(open) => {
						if (!open) {
							setConfirmAction(null);
						}
					}}
					onCompleted={refreshCategories}
					onSessionExpired={onSessionExpired}
				/>
			) : null}
		</>
	);
}
