import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PortalMediaPage } from '@/features/portal';

const mediaSearchSchema = z.object({
	video: z.string().optional().catch(undefined),
	photo: z.string().optional().catch(undefined)
});

export const Route = createFileRoute('/_public/media')({
	validateSearch: mediaSearchSchema,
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
	component: MediaRoute
});

function MediaRoute() {
	const { video, photo } = Route.useSearch();
	return <PortalMediaPage initialVideoId={video ?? null} initialPhotoId={photo ?? null} />;
}
