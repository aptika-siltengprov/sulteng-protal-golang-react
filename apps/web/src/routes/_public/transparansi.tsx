import { createFileRoute } from '@tanstack/react-router';
import { PortalTransparencyPage } from '@/features/portal';

export const Route = createFileRoute('/_public/transparansi')({
	head: () => ({
		meta: [
			{ title: 'Transparansi APBD, JDIH, LPSE & Satu Data — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Keterbukaan realisasi APBD 2026, laporan keuangan audited (LKPD WTP), katalog UMKM binaan NIB, regulasi daerah JDIH, pengadaan LPSE, serta unduhan dataset terbuka Satu Data CSV.'
			}
		]
	}),
	component: PortalTransparencyPage
});
