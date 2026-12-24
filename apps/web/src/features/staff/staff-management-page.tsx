import { RiAddLine, RiErrorWarningLine } from '@remixicon/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { DataTable } from '@/components/common/data-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { StaffMember } from '@/features/auth';
import { useDebouncedSearchParam } from '@/hooks/use-debounced-search-param';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { PAGE_SIZE_OPTIONS } from '@/lib/search-params';
import { ConfirmStaffActionDialog } from './confirm-staff-action-dialog';
import {
	DEFAULT_PAGE_SIZE,
	isAdministrator as hasAdministratorRole,
	type StaffActionKind,
	type StaffDirectorySearch,
	type StaffDirectoryTab
} from './model';
import {
	StaffApiError,
	listStaffMembersQueryOptions,
	staffKeys,
	type ListStaffMembersParams,
	type StaffMemberDetail,
	type StaffStatus
} from './queries';
import { ResetPasswordDialog } from './reset-password-dialog';
import { getStaffColumns } from './staff-columns';
import { StaffFormDialog } from './staff-form-dialog';
import { StaffToolbar } from './staff-toolbar';

export interface StaffManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	search?: StaffDirectorySearch;
	onSearchChange?: (opts: { search: (prev: StaffDirectorySearch) => StaffDirectorySearch }) => void;
	onSessionExpired?: () => void;
}

export function StaffManagementPage({
	currentStaff,
	client = defaultApiClient,
	search: controlledSearch,
	onSearchChange,
	onSessionExpired
}: StaffManagementPageProps) {
	const queryClient = useQueryClient();
	const [internalSearch, setInternalSearch] = useState<StaffDirectorySearch>({});

	const searchState = controlledSearch ?? internalSearch;
	const navigateSearch = useCallback(
		(opts: { search: (prev: StaffDirectorySearch) => StaffDirectorySearch }) => {
			if (onSearchChange) {
				onSearchChange(opts);
			} else {
				setInternalSearch((prev) => opts.search(prev));
			}
		},
		[onSearchChange]
	);

	const [localSearch, setLocalSearch] = useDebouncedSearchParam(searchState.search, navigateSearch);

	const [createOpen, setCreateOpen] = useState(false);
	const [editTarget, setEditTarget] = useState<StaffMemberDetail | null>(null);
	const [resetTarget, setResetTarget] = useState<StaffMemberDetail | null>(null);
	const [confirmAction, setConfirmAction] = useState<{
		kind: StaffActionKind;
		staff: StaffMemberDetail;
	} | null>(null);

	const isAdministrator = hasAdministratorRole(currentStaff.roles);
	const tab: StaffDirectoryTab = searchState.tab === 'deleted' ? 'deleted' : 'users';
	const page = searchState.page ?? 1;
	const pageSize = searchState.pageSize ?? DEFAULT_PAGE_SIZE;

	const effectiveStatus: StaffStatus | undefined =
		tab === 'deleted' ? 'deleted' : searchState.status;

	const params: ListStaffMembersParams = {
		search: searchState.search?.trim() || undefined,
		role: searchState.role,
		status: effectiveStatus,
		page,
		pageSize
	};

	const baseOptions = listStaffMembersQueryOptions(params, client);
	const staffQuery = useQuery({
		...baseOptions,
		enabled: isAdministrator,
		queryFn: async (ctx) => {
			try {
				return await baseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof StaffApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const columns = useMemo(
		() =>
			getStaffColumns({
				currentStaffId: currentStaff.id,
				onEdit: setEditTarget,
				onResetPassword: setResetTarget,
				onConfirmAction: (kind, staff) => setConfirmAction({ kind, staff })
			}),
		[currentStaff.id]
	);

	if (!isAdministrator) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					An administrator Role is required to view or manage Staff Members.
				</AlertDescription>
			</Alert>
		);
	}

	const data = staffQuery.data;
	const items = data?.items ?? [];
	const totalItems = data?.totalItems ?? 0;
	const totalPages = Math.max(data?.totalPages ?? 1, 1);
	const error = staffQuery.error instanceof StaffApiError ? staffQuery.error : null;

	const activeFilterCount =
		(searchState.role ? 1 : 0) + (tab === 'users' && searchState.status ? 1 : 0);
	const hasActiveFilters = Boolean(searchState.search?.trim()) || activeFilterCount > 0;

	const setFilter = <K extends keyof StaffDirectorySearch>(
		key: K,
		value: StaffDirectorySearch[K]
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
				role: undefined,
				status: undefined,
				page: 1
			})
		});
	};

	const goToPage = (nextPage: number) => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				page: nextPage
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

	function refreshDirectory() {
		void (async () => {
			await queryClient.invalidateQueries({ queryKey: staffKeys.all });
			if (page <= 1) {
				return;
			}
			try {
				const latest = await queryClient.fetchQuery(listStaffMembersQueryOptions(params, client));
				const maxPage = Math.max(latest.totalPages, 1);
				if (page > maxPage) {
					goToPage(maxPage);
				}
			} catch {
				// Error state is handled by the active directory query.
			}
		})();
	}

	const emptyMessage = hasActiveFilters
		? 'No Staff Members match the current search and filters.'
		: tab === 'deleted'
			? 'No deleted Staff Members.'
			: 'No Staff Members found.';

	return (
		<>
			<HeaderActions>
				<Button type="button" onClick={() => setCreateOpen(true)}>
					<RiAddLine data-icon="inline-start" />
					Add staff member
				</Button>
			</HeaderActions>

			<section className="flex flex-col gap-4">
				<Tabs
					value={tab}
					onValueChange={(value) => {
						const nextTab = value as StaffDirectoryTab;
						navigateSearch({
							search: (prev) => ({
								...prev,
								tab: nextTab === 'deleted' ? 'deleted' : undefined,
								status: nextTab === 'deleted' ? undefined : prev.status,
								page: 1
							})
						});
					}}
				>
					<TabsList>
						<TabsTrigger value="users">Users</TabsTrigger>
						<TabsTrigger value="deleted">Deleted</TabsTrigger>
					</TabsList>
				</Tabs>

				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>
							{error.status === 403 ? 'Access denied' : 'Unable to load staff members'}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>{error.message}</span>
							{error.status !== 403 && error.status !== 401 ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => void staffQuery.refetch()}
								>
									Retry
								</Button>
							) : null}
						</AlertDescription>
					</Alert>
				) : null}

				{staffQuery.isPending ? (
					<div className="border" aria-busy="true" aria-label="Loading staff members">
						<div className="flex flex-col gap-3 p-4">
							{Array.from({ length: 5 }).map((_, index) => (
								<div key={index} className="flex items-center gap-3">
									<Skeleton className="size-8 rounded-full" />
									<Skeleton className="h-4 w-48" />
									<Skeleton className="h-4 w-24" />
									<Skeleton className="ml-auto h-4 w-20" />
								</div>
							))}
						</div>
					</div>
				) : null}

				{!staffQuery.isPending && !error ? (
					<DataTable
						columns={columns}
						data={items}
						isLoading={staffQuery.isFetching}
						pageSize={pageSize}
						pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
						searchPlaceholder="Search by name or email"
						searchValue={localSearch}
						onSearchChange={setLocalSearch}
						manualPagination={true}
						pageCount={totalPages}
						pageIndex={(data?.page ?? page) - 1}
						totalRows={totalItems}
						onPageChange={(zeroBasedIndex) => goToPage(zeroBasedIndex + 1)}
						onPageSizeChange={handlePageSizeChange}
						emptyMessage={emptyMessage}
						subToolbar={
							<StaffToolbar
								tab={tab}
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
				<StaffFormDialog
					key="create"
					mode="create"
					currentStaffId={currentStaff.id}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setCreateOpen(false);
						}
					}}
					onSaved={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{editTarget ? (
				<StaffFormDialog
					key={`edit-${editTarget.id}`}
					mode="edit"
					staff={editTarget}
					currentStaffId={currentStaff.id}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setEditTarget(null);
						}
					}}
					onSaved={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{resetTarget ? (
				<ResetPasswordDialog
					key={`reset-${resetTarget.id}`}
					staff={resetTarget}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setResetTarget(null);
						}
					}}
					onReset={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{confirmAction ? (
				<ConfirmStaffActionDialog
					key={`${confirmAction.kind}-${confirmAction.staff.id}`}
					kind={confirmAction.kind}
					staff={confirmAction.staff}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setConfirmAction(null);
						}
					}}
					onCompleted={() => {
						refreshDirectory();
					}}
					onSessionExpired={onSessionExpired}
				/>
			) : null}
		</>
	);
}
