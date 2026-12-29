import { createFileRoute } from '@tanstack/react-router';
import { PORTAL_EVENTS, PortalEventDetailPage } from '@/features/portal';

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
	const { slug } = Route.useParams();
	return <PortalEventDetailPage slug={slug} />;
}
