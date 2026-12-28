import { createFileRoute } from '@tanstack/react-router';
import { PortalServicesPage } from '@/features/portal';

export const Route = createFileRoute('/_public/layanan')({
	head: () => ({
		meta: [
			{ title: 'Layanan Publik Berbasis Kebutuhan — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Direktori layanan publik Pemerintah Provinsi Sulawesi Tengah dengan 6 standar pelayanan wajib (UU No. 25/2009), filter persona warga, kategori, dan siklus hidup.'
			}
		]
	}),
	component: PortalServicesPage
});
