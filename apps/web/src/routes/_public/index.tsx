import { createFileRoute } from '@tanstack/react-router';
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
	component: PortalHomePage
});
