export type MediaKindFilter = 'Semua Media' | 'Video Kegiatan' | 'Foto Kegiatan';

export type MediaTopic =
	'Semua Bidang' | 'Pembangunan' | 'Pelayanan Publik' | 'UMKM & Ekonomi' | 'Sosial & Budaya';

export interface VideoScene {
	label: string;
	caption: string;
	image: string;
	imageAlt: string;
}

export interface ActivityVideo {
	id: string;
	code: string;
	title: string;
	topic: Exclude<MediaTopic, 'Semua Bidang'>;
	date: string;
	durationSec: number;
	durationLabel: string;
	location: string;
	organizer: string;
	speaker: string;
	summary: string;
	poster: string;
	posterAlt: string;
	scenes: VideoScene[];
}

export interface ActivityPhoto {
	id: string;
	code: string;
	title: string;
	topic: Exclude<MediaTopic, 'Semua Bidang'>;
	date: string;
	location: string;
	organizer: string;
	photographer: string;
	frameCount: number;
	caption: string;
	image: string;
	imageAlt: string;
}

export function filterMediaCollections(
	videos: readonly ActivityVideo[],
	photos: readonly ActivityPhoto[],
	kind: MediaKindFilter,
	topic: MediaTopic
): { videos: ActivityVideo[]; photos: ActivityPhoto[] } {
	const matchesTopic = (itemTopic: string) => topic === 'Semua Bidang' || itemTopic === topic;

	const filteredVideos =
		kind === 'Foto Kegiatan' ? [] : videos.filter((v) => matchesTopic(v.topic));
	const filteredPhotos =
		kind === 'Video Kegiatan' ? [] : photos.filter((p) => matchesTopic(p.topic));

	return {
		videos: filteredVideos,
		photos: filteredPhotos
	};
}

export function formatDurationSeconds(totalSeconds: number): string {
	const safe = Math.max(0, Math.floor(totalSeconds));
	const mins = Math.floor(safe / 60);
	const secs = safe % 60;
	return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
