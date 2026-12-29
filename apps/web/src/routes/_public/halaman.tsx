import { createFileRoute } from '@tanstack/react-router';
import { PortalDynamicPage } from '@/features/portal';

export const Route = createFileRoute('/_public/halaman')({
	head: () => ({
		meta: [
			{ title: 'Halaman Dinamis Berbasis Blok — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Susun dan acak blok informasi modular menjadi halaman dinamis portal Pemerintah Provinsi Sulawesi Tengah.'
			}
		]
	}),
	component: PortalDynamicPage
});
