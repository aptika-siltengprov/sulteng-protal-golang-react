import { useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import {
	EventApiError,
	getPublicEventBySlugQueryOptions,
	listPublicEventsQueryOptions,
	PortalEventDetailPage,
	type PortalEvent
} from '@/features/events';

const publicRouteApi = getRouteApi('/_public');

export const Route = createFileRoute('/_public/acara/$slug')({
	loader: async ({ context, params }) => {
		let event: PortalEvent | null = null;
		let missing = false;

		try {
			event = await context.queryClient.ensureQueryData(
				getPublicEventBySlugQueryOptions(params.slug, context.apiClient)
			);
		} catch (err) {
			if (err instanceof EventApiError && err.status === 404) {
				missing = true;
			}
		}

		await context.queryClient
			.ensureQueryData(
				listPublicEventsQueryOptions({ timeframe: 'all', page: 1, pageSize: 50 }, context.apiClient)
			)
			.catch(() => undefined);

		return { event, missing };
	},
	head: ({ loaderData }) => {
		const match = loaderData?.event;
		return {
			meta: [
				{
					title: match
						? `${match.title} — Acara Daerah sultengprov.go.id`
						: 'Acara Tidak Ditemukan — sultengprov.go.id'
				},
				{
					name: 'description',
					content: match
						? (match.summary ?? match.title)
						: 'Agenda atau acara daerah yang Anda cari tidak tersedia di portal resmi Pemerintah Provinsi Sulawesi Tengah.'
				}
			]
		};
	},
	component: EventDetailRoute
});

function EventDetailRoute() {
	const { siteSettings } = publicRouteApi.useLoaderData();
	const loaderData = Route.useLoaderData();
	const { apiClient } = Route.useRouteContext();
	const { slug } = Route.useParams();
	const navigate = useNavigate();

	const detailQuery = useQuery({
		...getPublicEventBySlugQueryOptions(slug, apiClient),
		enabled: !loaderData.missing
	});
	const listQuery = useQuery(
		listPublicEventsQueryOptions({ timeframe: 'all', page: 1, pageSize: 50 }, apiClient)
	);

	const isNotFound =
		loaderData.missing ||
		(detailQuery.error instanceof EventApiError && detailQuery.error.status === 404);

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventSlug: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventSlug } });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleSlug: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleSlug } });
		},
		[navigate]
	);

	return (
		<PortalEventDetailPage
			slug={slug}
			event={detailQuery.data ?? null}
			allEvents={listQuery.data?.items ?? []}
			isNotFound={isNotFound}
			isLoading={detailQuery.isLoading}
			isError={detailQuery.isError && !isNotFound}
			onRetry={() => {
				void detailQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenEvent={handleOpenEvent}
			onOpenArticle={handleOpenArticle}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
