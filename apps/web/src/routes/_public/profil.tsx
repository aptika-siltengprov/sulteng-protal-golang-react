import { createFileRoute } from '@tanstack/react-router';
import { PortalProfilePage } from '@/features/portal';

export const Route = createFileRoute('/_public/profil')({
	head: () => ({
		meta: [
			{ title: 'Profil, 13 Kab/Kota, Loket MPP & Privasi — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Profil Pemerintah Provinsi Sulawesi Tengah: jajaran pimpinan daerah, visi misi RPJMD 2025–2030, direktori perangkat daerah (OPD), 13 kabupaten/kota, loket tatap muka MPP, dan kebijakan privasi UU PDP.'
			}
		]
	}),
	component: PortalProfilePage
});
