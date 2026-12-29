import { createFileRoute } from '@tanstack/react-router';
import { PortalAllBlocksPage } from '@/features/portal';

export const Route = createFileRoute('/_public/blok')({
	head: () => ({
		meta: [
			{ title: 'Katalog Semua Blok Halaman Dinamis — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Katalog lengkap 22 blok desain modular portal Pemerintah Provinsi Sulawesi Tengah dalam tampilan langsung untuk disusun menjadi halaman dinamis.'
			}
		]
	}),
	component: PortalAllBlocksPage
});
