import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { z } from 'zod';
import type { PortalNavigateFn } from '@/components/portal';
import { PortalServicesPage } from '@/features/services';

const layananSearchSchema = z.object({
	service: z.string().optional().catch(undefined)
});

export const Route = createFileRoute('/_public/layanan')({
	validateSearch: layananSearchSchema,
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
	component: ServicesRoute
});

function ServicesRoute() {
	const { service } = Route.useSearch();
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

	const handleSelectServiceId = useCallback(
		(serviceId: string | null) => {
			void navigate({
				to: '/layanan',
				search: serviceId ? { service: serviceId } : {},
				replace: !serviceId
			});
		},
		[navigate]
	);

	return (
		<PortalServicesPage
			initialServiceId={service ?? null}
			onNavigate={handleNavigate}
			onSelectServiceId={handleSelectServiceId}
		/>
	);
}
