import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageEvents } from '@/features/auth';
import {
	EVENT_ATTENDANCE_MODES,
	EVENT_STATUSES,
	EventsManagementPage,
	listEventsQueryOptions,
	type EventDirectorySearch
} from '@/features/events';
import { asOptionalEnum, asOptionalInt, asOptionalString, asPageSize } from '@/lib/search-params';

export const Route = createFileRoute('/admin/events/')({
	ssr: false,
	staticData: {
		breadcrumb: 'Events',
		title: 'Events',
		description: 'Manage agency events, schedules, taxonomy, and publication status.'
	},
	validateSearch: (search: Record<string, unknown>): EventDirectorySearch => ({
		page: asOptionalInt(search.page),
		pageSize: asPageSize(search.pageSize),
		search: asOptionalString(search.search),
		status: asOptionalEnum(search.status, EVENT_STATUSES),
		categoryId: asOptionalString(search.categoryId),
		attendanceMode: asOptionalEnum(search.attendanceMode, EVENT_ATTENDANCE_MODES),
		archived: search.archived === true || search.archived === 'true' ? true : undefined
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		if (!canManageEvents(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listEventsQueryOptions(
					{
						search: deps.search,
						status: deps.status,
						categoryId: deps.categoryId,
						attendanceMode: deps.attendanceMode,
						archived: deps.archived ?? false,
						page: deps.page ?? 1,
						pageSize: deps.pageSize ?? 10
					},
					context.apiClient
				)
			);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: EventsListRoute
});

function EventsListRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	return (
		<EventsManagementPage
			currentStaff={staffMember}
			client={apiClient}
			search={search}
			onSearchChange={(opts) => {
				void navigate({ search: opts.search });
			}}
			onCreateNew={() => {
				void navigate({ to: '/admin/events/new' });
			}}
			onEditEvent={(eventId) => {
				void navigate({ to: '/admin/events/$eventId', params: { eventId } });
			}}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/events' }
				});
			}}
		/>
	);
}
