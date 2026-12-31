import { RiAddLine, RiErrorWarningLine } from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { DataTable } from '@/components/common/data-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageEvents, type StaffMember } from '@/features/auth';
import { TaxonomyApiError, listCategoriesQueryOptions } from '@/features/taxonomy';
import { useDebouncedSearchParam } from '@/hooks/use-debounced-search-param';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { PAGE_SIZE_OPTIONS } from '@/lib/search-params';
import { EventCancelDialog } from './event-cancel-dialog';
import { getEventColumns } from './events-columns';
import { EventsToolbar } from './events-toolbar';
import { useEventsManagementActions } from './use-events-management-actions';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, type EventDirectorySearch } from '../model';
import {
	EventApiError,
	listEventsQueryOptions,
	type ListEventsParams,
	type PortalEvent
} from '../queries';

export interface EventsManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	search?: EventDirectorySearch;
	onSearchChange?: (opts: { search: (prev: EventDirectorySearch) => EventDirectorySearch }) => void;
	onCreateNew: () => void;
	onEditEvent: (eventId: string) => void;
	onSessionExpired?: () => void;
}

export function EventsManagementPage({
	currentStaff,
	client = defaultApiClient,
	search: controlledSearch,
	onSearchChange,
	onCreateNew,
	onEditEvent,
	onSessionExpired
}: EventsManagementPageProps) {
	const [internalSearch, setInternalSearch] = useState<EventDirectorySearch>({});
	const [cancelTarget, setCancelTarget] = useState<PortalEvent | null>(null);
	const [cancelReason, setCancelReason] = useState('');

	const searchState = controlledSearch ?? internalSearch;
	const navigateSearch = useCallback(
		(opts: { search: (prev: EventDirectorySearch) => EventDirectorySearch }) => {
			if (onSearchChange) {
				onSearchChange(opts);
			} else {
				setInternalSearch((prev) => opts.search(prev));
			}
		},
		[onSearchChange]
	);

	const [localSearch, setLocalSearch] = useDebouncedSearchParam(searchState.search, navigateSearch);

	const allowed = canManageEvents(currentStaff.roles);
	const page = searchState.page ?? DEFAULT_PAGE;
	const pageSize = searchState.pageSize ?? DEFAULT_PAGE_SIZE;

	const params: ListEventsParams = {
		search: searchState.search,
		status: searchState.status,
		categoryId: searchState.categoryId,
		attendanceMode: searchState.attendanceMode,
		archived: searchState.archived ?? false,
		page,
		pageSize
	};

	const eventsBaseOptions = listEventsQueryOptions(params, client);
	const eventsQuery = useQuery({
		...eventsBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await eventsBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof EventApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const categoriesBaseOptions = listCategoriesQueryOptions(
		{ contentType: 'event', status: 'active' },
		client
	);
	const categoriesQuery = useQuery({
		...categoriesBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await categoriesBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const {
		actionError,
		adjustingEventIds,
		isUpdating,
		handleStatusChange,
		handleArchive,
		handleRestore,
		handleAdjustRegisteredCount
	} = useEventsManagementActions({ client, onSessionExpired });

	const columns = useMemo(
		() =>
			getEventColumns({
				onEdit: (event) => onEditEvent(event.id),
				onPublish: (event) => void handleStatusChange(event, 'published'),
				onCancel: (event) => {
					setCancelTarget(event);
					setCancelReason('');
				},
				onSetDraft: (event) => void handleStatusChange(event, 'draft'),
				onArchive: (event) => void handleArchive(event),
				onRestore: (event) => void handleRestore(event),
				onAdjustRegisteredCount: (event, delta) => void handleAdjustRegisteredCount(event, delta),
				adjustingEventIds
			}),
		[
			adjustingEventIds,
			handleAdjustRegisteredCount,
			handleArchive,
			handleRestore,
			handleStatusChange,
			onEditEvent
		]
	);

	if (!allowed) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine className="size-4" />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					Administrator or editor role is required to manage events.
				</AlertDescription>
			</Alert>
		);
	}

	const hasActiveFilters = Boolean(
		searchState.search ||
		searchState.status ||
		searchState.categoryId ||
		searchState.attendanceMode ||
		searchState.archived
	);

	const errorStatus = eventsQuery.error instanceof EventApiError ? eventsQuery.error.status : 0;
	const categoriesErrorStatus =
		categoriesQuery.error instanceof TaxonomyApiError ? categoriesQuery.error.status : 0;

	return (
		<>
			<HeaderActions>
				<Button onClick={onCreateNew}>
					<RiAddLine className="size-4" />
					New event
				</Button>
			</HeaderActions>

			{actionError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>Action failed</AlertTitle>
					<AlertDescription>{actionError}</AlertDescription>
				</Alert>
			) : null}

			{categoriesQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>
						{categoriesErrorStatus === 403
							? 'Category filters unavailable'
							: 'Unable to load category filters'}
					</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>{categoriesQuery.error.message}</span>
						{categoriesErrorStatus !== 401 && categoriesErrorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void categoriesQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : null}

			{eventsQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>Unable to load events</AlertTitle>
					<AlertDescription className="flex items-center justify-between gap-4">
						<span>{eventsQuery.error.message}</span>
						{errorStatus !== 401 && errorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void eventsQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : eventsQuery.isPending ? (
				<div className="space-y-3" aria-label="Loading events">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-64 w-full" />
				</div>
			) : (
				<DataTable
					columns={columns}
					data={eventsQuery.data.items}
					isLoading={eventsQuery.isFetching}
					pageSize={pageSize}
					pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
					searchPlaceholder="Search events by title or slug"
					searchValue={localSearch}
					onSearchChange={setLocalSearch}
					manualPagination
					pageCount={eventsQuery.data.totalPages}
					pageIndex={(eventsQuery.data.page ?? page) - 1}
					totalRows={eventsQuery.data.totalItems}
					onPageChange={(index) =>
						navigateSearch({ search: (prev) => ({ ...prev, page: index + 1 }) })
					}
					onPageSizeChange={(nextSize) =>
						navigateSearch({ search: (prev) => ({ ...prev, page: 1, pageSize: nextSize }) })
					}
					emptyMessage={
						hasActiveFilters ? 'No events match the current filters.' : 'No events found.'
					}
					subToolbar={
						<EventsToolbar
							status={searchState.status}
							categoryId={searchState.categoryId}
							attendanceMode={searchState.attendanceMode}
							archived={searchState.archived}
							categories={categoriesQuery.data?.items ?? []}
							onStatusChange={(status) =>
								navigateSearch({ search: (prev) => ({ ...prev, page: 1, status }) })
							}
							onCategoryChange={(categoryId) =>
								navigateSearch({ search: (prev) => ({ ...prev, page: 1, categoryId }) })
							}
							onAttendanceModeChange={(attendanceMode) =>
								navigateSearch({ search: (prev) => ({ ...prev, page: 1, attendanceMode }) })
							}
							onArchivedChange={(archived) =>
								navigateSearch({
									search: (prev) => ({ ...prev, page: 1, archived: archived || undefined })
								})
							}
							onReset={() =>
								navigateSearch({
									search: (prev) => ({
										page: 1,
										pageSize: prev.pageSize,
										search: prev.search
									})
								})
							}
						/>
					}
				/>
			)}

			<EventCancelDialog
				target={cancelTarget}
				reason={cancelReason}
				isPending={isUpdating}
				error={actionError}
				onReasonChange={setCancelReason}
				onClose={() => setCancelTarget(null)}
				onConfirm={() => {
					if (!cancelTarget) return;
					void handleStatusChange(cancelTarget, 'cancelled', cancelReason.trim()).then((ok) => {
						if (ok) {
							setCancelTarget(null);
							setCancelReason('');
						}
					});
				}}
			/>
		</>
	);
}
