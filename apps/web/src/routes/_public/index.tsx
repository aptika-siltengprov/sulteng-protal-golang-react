import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { listPublicArticlesQueryOptions, type ListPublicArticlesParams } from '@/features/articles';
import { listPublicEventsQueryOptions, type ListPublicEventsParams } from '@/features/events';
import { PortalHomePage } from '@/features/portal';

const HOME_EVENTS_PARAMS: ListPublicEventsParams = {
	timeframe: 'upcoming',
	page: 1,
	pageSize: 4
};

const HOME_ARTICLES_PARAMS: ListPublicArticlesParams = {
	page: 1,
	pageSize: 10
};

export const Route = createFileRoute('/_public/')({
	loader: async ({ context }) => {
		await Promise.allSettled([
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(HOME_EVENTS_PARAMS, context.apiClient)
			),
			context.queryClient.ensureQueryData(
				listPublicArticlesQueryOptions(HOME_ARTICLES_PARAMS, context.apiClient)
			)
		]);
	},
	head: () => ({
		meta: [
			{ title: 'Provinsi Sulawesi Tengah — Portal Resmi Layanan Publik & Informasi Warga' },
			{
				name: 'description',
				content:
					'Portal Resmi Pemerintah Provinsi Sulawesi Tengah (sultengprov.go.id). Layanan publik berbasis siklus hidup tanpa login, informasi darurat, transparansi APBD/JDIH/LPSE/PPID, media dokumentasi, dan direktori 13 Kab/Kota serta 49 OPD.'
			}
		]
	}),
	component: HomeRoute
});

function HomeRoute() {
	const { apiClient } = Route.useRouteContext();
	const navigate = useNavigate();
	const eventsQuery = useQuery(listPublicEventsQueryOptions(HOME_EVENTS_PARAMS, apiClient));
	const articlesQuery = useQuery(listPublicArticlesQueryOptions(HOME_ARTICLES_PARAMS, apiClient));

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: {
						...(target.search?.type ? { type: target.search.type } : {}),
						...(target.search?.doc ? { doc: target.search.doc } : {})
					},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/layanan') {
				void navigate({
					to: '/layanan',
					search: target.search?.service ? { service: target.search.service } : {},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/transparansi') {
				void navigate({
					to: '/transparansi',
					search: {
						...(target.search?.reg ? { reg: target.search.reg } : {}),
						...(target.search?.sector ? { sector: target.search.sector } : {}),
						...(target.search?.umkm ? { umkm: target.search.umkm } : {})
					},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/media') {
				void navigate({
					to: '/media',
					search: {
						...(target.search?.video ? { video: target.search.video } : {}),
						...(target.search?.photo ? { photo: target.search.photo } : {})
					},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleId: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleId } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	return (
		<PortalHomePage
			apiClient={apiClient}
			articles={articlesQuery.data?.items ?? []}
			isArticlesError={articlesQuery.isError}
			isArticlesLoading={articlesQuery.isLoading}
			onRetryArticles={() => {
				void articlesQuery.refetch();
			}}
			events={eventsQuery.data?.items ?? []}
			totalEvents={eventsQuery.data?.totalItems ?? 0}
			isEventsError={eventsQuery.isError}
			isEventsLoading={eventsQuery.isLoading}
			onRetryEvents={() => {
				void eventsQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		/>
	);
}
