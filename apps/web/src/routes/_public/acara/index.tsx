import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalEventsPage } from '@/features/events';

const publicRouteApi = getRouteApi('/_public');

export const Route = createFileRoute('/_public/acara/')({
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

	const handleOpenEvent = useCallback(
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	return (
		<PortalEventsPage
			onNavigate={handleNavigate}
			onOpenEvent={handleOpenEvent}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
