import { createFileRoute } from '@tanstack/react-router';
import { PortalNewsPage } from '@/features/portal';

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
	component: PortalNewsPage
});
