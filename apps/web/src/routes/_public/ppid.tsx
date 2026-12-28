import { createFileRoute } from '@tanstack/react-router';
import { PortalPpidPage } from '@/features/portal';

export const Route = createFileRoute('/_public/ppid')({
	head: () => ({
		meta: [
			{ title: 'PPID, LaporSulteng (SP4N-LAPOR!) & Tiket — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Ajukan permohonan informasi publik PPID, laporkan kendala layanan atau pungli secara anonim melalui SP4N-LAPOR! (No Wrong Door), lacak status tiket, dan akses arsip DIP 4 klasifikasi.'
			}
		]
	}),
	component: PortalPpidPage
});
