import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { z } from 'zod';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalPpidPage } from '@/features/ppid';

const ppidSearchSchema = z.object({
	type: z.string().optional().catch(undefined),
	doc: z.string().optional().catch(undefined)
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
	const { type, doc } = Route.useSearch();
	const navigate = useNavigate();

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: {
						...(target.search?.type ? { type: target.search.type } : {}),
						...(target.search?.doc ? { doc: target.search.doc } : {})
					},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleSelectDocId = useCallback(
		(docId: string | null) => {
			void navigate({
				to: '/ppid',
				search: {
					...(type ? { type } : {}),
					...(docId ? { doc: docId } : {})
				},
				replace: !docId
			});
		},
		[navigate, type]
	);

	return (
		<PortalPpidPage
			defaultRequestType={type}
			initialDocId={doc ?? null}
			onNavigate={handleNavigate}
			onSelectDocId={handleSelectDocId}
		/>
	);
}
