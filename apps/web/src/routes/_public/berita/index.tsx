import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalNewsPage } from '@/features/articles';

export const Route = createFileRoute('/_public/berita/')({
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
	const navigate = useNavigate();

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
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	return (
		<PortalNewsPage
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		/>
	);
}
