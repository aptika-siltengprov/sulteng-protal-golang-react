import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { z } from 'zod';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalTransparencyPage, type TransparencyModalSelection } from '@/features/transparency';

const transparencySearchSchema = z.object({
	reg: z.string().optional().catch(undefined),
	sector: z.string().optional().catch(undefined),
	umkm: z.string().optional().catch(undefined)
});

export const Route = createFileRoute('/_public/transparansi')({
	validateSearch: transparencySearchSchema,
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
	component: TransparencyRoute
});

function TransparencyRoute() {
	const { reg, sector, umkm } = Route.useSearch();
	const navigate = useNavigate();

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: target.search?.type ? { type: target.search.type } : {},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleChangeSelection = useCallback(
		(next: TransparencyModalSelection) => {
			const search: Record<string, string> = {};
			if (next.reg) search.reg = next.reg;
			if (next.sector) search.sector = next.sector;
			if (next.umkm) search.umkm = next.umkm;
			void navigate({
				to: '/transparansi',
				search,
				replace: Object.keys(search).length === 0
			});
		},
		[navigate]
	);

	return (
		<PortalTransparencyPage
			selection={{ reg: reg ?? null, sector: sector ?? null, umkm: umkm ?? null }}
			onNavigate={handleNavigate}
			onChangeSelection={handleChangeSelection}
		/>
	);
}
