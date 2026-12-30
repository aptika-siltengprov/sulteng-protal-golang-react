import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import { PortalMediaPage } from '@/features/media';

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
	const navigate = useNavigate();

	const clearPhotoParam = () => {
		if (!photo) return;
		void navigate({
			to: '/media',
			search: video ? { video } : {},
			replace: true
		});
	};

	const clearVideoParam = () => {
		if (!video) return;
		void navigate({
			to: '/media',
			search: photo ? { photo } : {},
			replace: true
		});
	};

	return (
		<PortalMediaPage
			initialVideoId={video ?? null}
			initialPhotoId={photo ?? null}
			onClearPhotoParam={clearPhotoParam}
			onClearVideoParam={clearVideoParam}
		/>
	);
}
