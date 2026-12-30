import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalHomePage } from '@/features/portal';

export const Route = createFileRoute('/_public/')({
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
	const navigate = useNavigate();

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
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		/>
	);
}
