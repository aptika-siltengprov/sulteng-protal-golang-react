import { createFileRoute } from '@tanstack/react-router';
import { PortalEventsPage } from '@/features/portal';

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
	component: PortalEventsPage
});
