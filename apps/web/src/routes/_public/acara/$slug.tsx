import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { PORTAL_EVENTS, PortalEventDetailPage } from '@/features/events';

const publicRouteApi = getRouteApi('/_public');

export const Route = createFileRoute('/_public/acara/$slug')({
	head: ({ params }) => {
		const match = PORTAL_EVENTS.find((item) => item.id.toLowerCase() === params.slug.toLowerCase());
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
						? match.summary
						: 'Agenda atau acara daerah yang Anda cari tidak tersedia di portal resmi Pemerintah Provinsi Sulawesi Tengah.'
				}
			]
		};
	},
	component: EventDetailRoute
});

function EventDetailRoute() {
	const { siteSettings } = publicRouteApi.useLoaderData();
	const { slug } = Route.useParams();
	const navigate = useNavigate();

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleId: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleId } });
		},
		[navigate]
	);

	return (
		<PortalEventDetailPage
			slug={slug}
			onNavigate={handleNavigate}
			onOpenEvent={handleOpenEvent}
			onOpenArticle={handleOpenArticle}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
