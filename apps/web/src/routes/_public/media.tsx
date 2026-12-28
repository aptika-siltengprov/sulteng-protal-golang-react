import { createFileRoute } from '@tanstack/react-router';
import { PortalMediaPage } from '@/features/portal';

export const Route = createFileRoute('/_public/media')({
	head: () => ({
		meta: [
			{ title: 'Media Kegiatan (Foto & Video) — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Dokumentasi resmi kegiatan Pemerintah Provinsi Sulawesi Tengah: liputan video tinjauan lapangan, pelayanan publik, UMKM, serta arsip foto kegiatan perangkat daerah.'
			}
		]
	}),
	component: PortalMediaPage
});
