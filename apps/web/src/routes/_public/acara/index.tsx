import { useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { z } from 'zod';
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

const UPCOMING_EVENTS_PARAMS: ListPublicEventsParams = {
	timeframe: 'upcoming',
	page: 1,
	pageSize: 50
};

const acaraSearchSchema = z.object({
	q: z
		.string()
		.trim()
		.transform((value) => value || undefined)
		.optional()
		.catch(undefined),
	category: z
		.string()
		.trim()
		.transform((value) => value || undefined)
		.optional()
		.catch(undefined),
	mode: z.enum(['in_person', 'online', 'hybrid']).optional().catch(undefined),
	timeframe: z.enum(['all', 'upcoming', 'past']).optional().catch(undefined)
});

type AcaraSearch = z.infer<typeof acaraSearchSchema>;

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
	validateSearch: acaraSearchSchema,
	loaderDeps: ({ search }) => ({
		q: search.q,
		category: search.category,
		mode: search.mode,
		timeframe: search.timeframe
	}),
	loader: async ({ context, deps }) => {
		const listParams = toListParams(deps);
		await Promise.allSettled([
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(listParams, context.apiClient)
			),
			context.queryClient.ensureQueryData(listPublicEventCategoriesQueryOptions(context.apiClient)),
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(UPCOMING_EVENTS_PARAMS, context.apiClient)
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

	const eventsQuery = useQuery(listPublicEventsQueryOptions(listParams, apiClient));
	const categoriesQuery = useQuery(listPublicEventCategoriesQueryOptions(apiClient));
	const spotlightQuery = useQuery(listPublicEventsQueryOptions(UPCOMING_EVENTS_PARAMS, apiClient));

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
