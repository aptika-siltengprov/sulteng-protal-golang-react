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
import { ConfirmTaxonomyActionDialog } from './confirm-taxonomy-action-dialog';
import { DEFAULT_PAGE_SIZE, type TagDirectorySearch, type TaxonomyActionKind } from './model';
import {
	TaxonomyApiError,
	archiveTagMutationOptions,
	deleteTagMutationOptions,
	executeTaxonomyAction,
	listTagsQueryOptions,
	restoreTagMutationOptions,
	taxonomyKeys,
	withSessionExpiry,
	type ListTagsParams,
	type Tag
} from './queries';
import { getTagColumns } from './tag-columns';
import { TagFormDialog } from './tag-form-dialog';
import { TagToolbar } from './tag-toolbar';

export interface TagManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	search?: TagDirectorySearch;
	onSearchChange?: (opts: { search: (prev: TagDirectorySearch) => TagDirectorySearch }) => void;
	onSessionExpired?: () => void;
}

export function TagManagementPage({
	currentStaff,
	client = defaultApiClient,
	search: controlledSearch,
	onSearchChange,
	onSessionExpired
}: TagManagementPageProps) {
	const queryClient = useQueryClient();
	const [internalSearch, setInternalSearch] = useState<TagDirectorySearch>({});
	const [createOpen, setCreateOpen] = useState(false);
	const [editTarget, setEditTarget] = useState<Tag | null>(null);
	const [confirmAction, setConfirmAction] = useState<{
		kind: TaxonomyActionKind;
		tag: Tag;
	} | null>(null);

	const archiveMutation = useMutation(archiveTagMutationOptions(client));
	const restoreMutation = useMutation(restoreTagMutationOptions(client));
	const deleteMutation = useMutation(deleteTagMutationOptions(client));

	const searchState = controlledSearch ?? internalSearch;
	const navigateSearch = useCallback(
		(opts: { search: (prev: TagDirectorySearch) => TagDirectorySearch }) => {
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

	const params: ListTagsParams = {
		status: searchState.status ?? 'all',
		search: searchState.search?.trim() || undefined
	};

	const baseOptions = listTagsQueryOptions(params, client);
	const tagsQuery = useQuery({
		...baseOptions,
		enabled: allowed,
		queryFn: (ctx) => withSessionExpiry(() => baseOptions.queryFn!(ctx), onSessionExpired)()
	});

	const columns = useMemo(
		() =>
			getTagColumns({
				onEdit: setEditTarget,
				onConfirmAction: (kind, tag) => setConfirmAction({ kind, tag })
			}),
		[]
	);

	if (!allowed) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					An administrator or operator Role is required to view or manage Tags.
				</AlertDescription>
			</Alert>
		);
	}

	const items = tagsQuery.data?.items ?? [];
	const error = tagsQuery.error instanceof TaxonomyApiError ? tagsQuery.error : null;

	const activeStatus =
		searchState.status && searchState.status !== 'all' ? searchState.status : undefined;
	const activeFilterCount = activeStatus ? 1 : 0;
	const hasActiveFilters = Boolean(searchState.search?.trim()) || activeFilterCount > 0;

	const setFilter = <K extends keyof TagDirectorySearch>(key: K, value: TagDirectorySearch[K]) => {
		const normalized = key === 'status' && value === 'all' ? undefined : value || undefined;
		navigateSearch({
			search: (prev) => ({
				...prev,
				[key]: normalized
			})
		});
	};

	const clearAllFilters = () => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				status: undefined
			})
		});
	};

	const handlePageSizeChange = (nextPageSize: number) => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				pageSize: nextPageSize
			})
		});
	};

	const emptyMessage = hasActiveFilters
		? 'No Tags match the current search and filters.'
		: 'No Tags found.';

	function refreshTags() {
		void queryClient.invalidateQueries({ queryKey: taxonomyKeys.tags() });
	}

	return (
		<>
			<HeaderActions>
				<Button type="button" onClick={() => setCreateOpen(true)}>
					<RiAddLine data-icon="inline-start" />
					Add tag
				</Button>
			</HeaderActions>

			<section className="flex flex-col gap-4">
				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>
							{error.status === 403 ? 'Access denied' : 'Unable to load tags'}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>{error.message}</span>
							{error.status !== 403 && error.status !== 401 ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => void tagsQuery.refetch()}
								>
									Retry
								</Button>
							) : null}
						</AlertDescription>
					</Alert>
				) : null}

				{tagsQuery.isPending ? (
					<div className="border" aria-busy="true" aria-label="Loading tags">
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

				{!tagsQuery.isPending && !error ? (
					<DataTable
						columns={columns}
						data={items}
						isLoading={tagsQuery.isFetching}
						pageSize={pageSize}
						pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
						searchPlaceholder="Search by name or slug"
						searchValue={localSearch}
						onSearchChange={setLocalSearch}
						onPageSizeChange={handlePageSizeChange}
						emptyMessage={emptyMessage}
						subToolbar={
							<TagToolbar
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
				<TagFormDialog
					key="create"
					mode="create"
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setCreateOpen(false);
						}
					}}
					onSaved={refreshTags}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{editTarget ? (
				<TagFormDialog
					key={`edit-${editTarget.id}`}
					mode="edit"
					tag={editTarget}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setEditTarget(null);
						}
					}}
					onSaved={refreshTags}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{confirmAction ? (
				<ConfirmTaxonomyActionDialog
					key={`${confirmAction.kind}-${confirmAction.tag.id}`}
					kind={confirmAction.kind}
					entityLabel="Tag"
					name={confirmAction.tag.name}
					onConfirm={() =>
						executeTaxonomyAction(confirmAction.kind, confirmAction.tag.id, {
							archive: archiveMutation.mutateAsync,
							restore: restoreMutation.mutateAsync,
							remove: deleteMutation.mutateAsync
						})
					}
					onOpenChange={(open) => {
						if (!open) {
							setConfirmAction(null);
						}
					}}
					onCompleted={refreshTags}
					onSessionExpired={onSessionExpired}
				/>
			) : null}
		</>
	);
}
