import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalNewsPage } from '@/features/articles';
import { listPublicEventsQueryOptions, type ListPublicEventsParams } from '@/features/events';

const NEWS_AGENDA_PARAMS: ListPublicEventsParams = {
	timeframe: 'upcoming',
	page: 1,
	pageSize: 5
};

export const Route = createFileRoute('/_public/berita/')({
	loader: async ({ context }) => {
		await context.queryClient
			.ensureQueryData(listPublicEventsQueryOptions(NEWS_AGENDA_PARAMS, context.apiClient))
			.catch(() => undefined);
	},
	head: () => ({
		meta: [
			{ title: 'Berita, Pengumuman & Uji Publik Kebijakan — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Siaran pers resmi, jadwal agenda daerah, jam pelayanan, serta ruang konsultasi publik terbuka untuk rancangan Raperda dan kebijakan Pemerintah Provinsi Sulawesi Tengah.'
			}
		]
	}),
	component: NewsRoute
});

function NewsRoute() {
	const { apiClient } = Route.useRouteContext();
	const navigate = useNavigate();
	const agendaQuery = useQuery(listPublicEventsQueryOptions(NEWS_AGENDA_PARAMS, apiClient));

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

	const handleOpenArticle = useCallback(
		(articleId: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleId } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(slug: string) => {
			void navigate({ to: '/acara/$slug', params: { slug } });
		},
		[navigate]
	);

	return (
		<PortalNewsPage
			events={agendaQuery.data?.items ?? []}
			isEventsError={agendaQuery.isError}
			isEventsLoading={agendaQuery.isLoading}
			onRetryEvents={() => {
				void agendaQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		/>
	);
}
