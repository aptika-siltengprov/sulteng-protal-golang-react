import { useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import {
	listPublicEventCategoriesQueryOptions,
	listPublicEventsQueryOptions,
	PortalEventsPage,
	type EventAttendanceMode,
	type EventTimeframe,
	type ListPublicEventsParams
} from '@/features/events';

const publicRouteApi = getRouteApi('/_public');

interface AcaraSearch {
	q?: string;
	category?: string;
	mode?: EventAttendanceMode;
	timeframe?: EventTimeframe;
}

const VALID_MODES = new Set<string>(['in_person', 'online', 'hybrid']);
const VALID_TIMEFRAMES = new Set<string>(['all', 'upcoming', 'past']);

function validateAcaraSearch(search: Record<string, unknown>): AcaraSearch {
	const q = typeof search.q === 'string' && search.q.trim() !== '' ? search.q.trim() : undefined;
	const category =
		typeof search.category === 'string' && search.category.trim() !== ''
			? search.category.trim()
			: undefined;
	const mode =
		typeof search.mode === 'string' && VALID_MODES.has(search.mode)
			? (search.mode as EventAttendanceMode)
			: undefined;
	const timeframe =
		typeof search.timeframe === 'string' && VALID_TIMEFRAMES.has(search.timeframe)
			? (search.timeframe as EventTimeframe)
			: undefined;
	return { q, category, mode, timeframe };
}

function toListParams(search: AcaraSearch): ListPublicEventsParams {
	return {
		search: search.q,
		categorySlug: search.category,
		attendanceMode: search.mode,
		timeframe: search.timeframe ?? 'all',
		page: 1,
		pageSize: 50
	};
}

export const Route = createFileRoute('/_public/acara/')({
	validateSearch: validateAcaraSearch,
	loaderDeps: ({ search }) => ({
		q: search.q,
		category: search.category,
		mode: search.mode,
		timeframe: search.timeframe
	}),
	loader: async ({ context, deps }) => {
		const listParams = toListParams(deps);
		const upcomingParams: ListPublicEventsParams = { timeframe: 'upcoming', page: 1, pageSize: 50 };
		await Promise.allSettled([
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(listParams, context.apiClient)
			),
			context.queryClient.ensureQueryData(listPublicEventCategoriesQueryOptions(context.apiClient)),
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(upcomingParams, context.apiClient)
			)
		]);
	},
	head: () => ({
		meta: [
			{ title: 'Agenda & Acara Resmi Daerah — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Kalender resmi pelatihan gratis, forum uji publik Raperda, klinik perizinan OSS RBA, dan festival budaya Pemerintah Provinsi Sulawesi Tengah.'
			}
		]
	}),
	component: EventsRoute
});

function EventsRoute() {
	const { siteSettings } = publicRouteApi.useLoaderData();
	const { apiClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	const listParams = toListParams(search);
	const upcomingParams: ListPublicEventsParams = { timeframe: 'upcoming', page: 1, pageSize: 50 };

	const eventsQuery = useQuery(listPublicEventsQueryOptions(listParams, apiClient));
	const categoriesQuery = useQuery(listPublicEventCategoriesQueryOptions(apiClient));
	const spotlightQuery = useQuery(listPublicEventsQueryOptions(upcomingParams, apiClient));

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: target.search?.type ? { type: target.search.type } : {},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(slug: string) => {
			void navigate({ to: '/acara/$slug', params: { slug } });
		},
		[navigate]
	);

	const handleFilterChange = useCallback(
		(
			next: Partial<{
				search: string;
				categorySlug: string;
				attendanceMode: EventAttendanceMode | '';
				timeframe: EventTimeframe;
			}>
		) => {
			void navigate({
				search: (prev) => ({
					q: next.search !== undefined ? next.search || undefined : prev.q,
					category:
						next.categorySlug !== undefined ? next.categorySlug || undefined : prev.category,
					mode: next.attendanceMode !== undefined ? next.attendanceMode || undefined : prev.mode,
					timeframe:
						next.timeframe !== undefined
							? next.timeframe === 'all'
								? undefined
								: next.timeframe
							: prev.timeframe
				})
			});
		},
		[navigate]
	);

	const handleResetFilters = useCallback(() => {
		void navigate({ search: {} });
	}, [navigate]);

	return (
		<PortalEventsPage
			events={eventsQuery.data?.items ?? []}
			spotlightCandidates={spotlightQuery.data?.items ?? []}
			categories={categoriesQuery.data?.items ?? []}
			totalItems={eventsQuery.data?.totalItems ?? 0}
			filters={{
				search: search.q ?? '',
				categorySlug: search.category ?? '',
				attendanceMode: search.mode ?? '',
				timeframe: search.timeframe ?? 'all'
			}}
			isLoading={eventsQuery.isLoading}
			isError={eventsQuery.isError}
			onFilterChange={handleFilterChange}
			onResetFilters={handleResetFilters}
			onRetry={() => {
				void eventsQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenEvent={handleOpenEvent}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
