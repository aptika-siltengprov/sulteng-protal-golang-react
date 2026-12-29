import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PortalPpidPage } from '@/features/portal';

const ppidSearchSchema = z.object({
	type: z.string().optional().catch(undefined)
});

export const Route = createFileRoute('/_public/ppid')({
	validateSearch: ppidSearchSchema,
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
	component: PpidRoute
});

function PpidRoute() {
	const { type } = Route.useSearch();
	return <PortalPpidPage defaultRequestType={type} />;
}
