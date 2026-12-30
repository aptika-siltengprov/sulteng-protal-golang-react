import { useEffect, useMemo, useState } from 'react';
import { MediaFilterBar } from './media-filter-bar';
import { MediaFullscreenVideoModal, MediaPhotoLightboxModal } from './media-modals';
import { MediaPhotoGallerySection } from './media-photo-gallery-section';
import { MediaVideoSection } from './media-video-section';
import { filterMediaCollections } from './model';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS } from './model.mock';
import type { ActivityPhoto, ActivityVideo, MediaKindFilter, MediaTopic } from './model';
import { PortalPageHero } from '@/components/portal';

interface PortalMediaPageProps {
	initialVideoId?: string | null;
	initialPhotoId?: string | null;
	onClearPhotoParam?: () => void;
	onClearVideoParam?: () => void;
}

interface PortalMediaContentProps {
	initialSelectedVideoId: string | null;
	initialSelectedPhotoId: string | null;
	onClearPhotoParam?: () => void;
	onClearVideoParam?: () => void;
}

export function PortalMediaPage({
	initialVideoId = null,
	initialPhotoId = null,
	onClearPhotoParam,
	onClearVideoParam
}: PortalMediaPageProps) {
	return (
		<PortalMediaContent
			key={`${initialVideoId ?? ''}:${initialPhotoId ?? ''}`}
			initialSelectedVideoId={initialVideoId}
			initialSelectedPhotoId={initialPhotoId}
			onClearPhotoParam={onClearPhotoParam}
			onClearVideoParam={onClearVideoParam}
		/>
	);
}

function PortalMediaContent({
	initialSelectedVideoId,
	initialSelectedPhotoId,
	onClearPhotoParam,
	onClearVideoParam
}: PortalMediaContentProps) {
	const [mediaKind, setMediaKind] = useState<MediaKindFilter>('Semua Media');
	const [activeTopic, setActiveTopic] = useState<MediaTopic>('Semua Bidang');

	const [selectedVideoId, setSelectedVideoId] = useState<string>(
		initialSelectedVideoId || ACTIVITY_VIDEOS[0]?.id || ''
	);
	const [isPlaying, setIsPlaying] = useState(false);
	const [playback, setPlayback] = useState<{ videoId: string; sec: number }>({
		videoId: initialSelectedVideoId || ACTIVITY_VIDEOS[0]?.id || '',
		sec: 0
	});
	const [showCaptions, setShowCaptions] = useState(true);
	const [fullscreenVideo, setFullscreenVideo] = useState<ActivityVideo | null>(null);
	const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(
		initialSelectedPhotoId ?? null
	);

	const { videos: visibleVideos, photos: visiblePhotos } = useMemo(
		() => filterMediaCollections(ACTIVITY_VIDEOS, ACTIVITY_PHOTOS, mediaKind, activeTopic),
		[mediaKind, activeTopic]
	);

	const activeVideo = useMemo(() => {
		const inFiltered = visibleVideos.find((v) => v.id === selectedVideoId);
		return inFiltered ?? visibleVideos[0] ?? null;
	}, [visibleVideos, selectedVideoId]);

	const elapsedSec = activeVideo && playback.videoId === activeVideo.id ? playback.sec : 0;

	// Browser interval ticker advances simulated playback clock while playing.
	useEffect(() => {
		if (!isPlaying || !activeVideo) return;
		const videoId = activeVideo.id;
		const durationSec = activeVideo.durationSec;
		const intervalId = window.setInterval(() => {
			setPlayback((prev) => {
				const current = prev.videoId === videoId ? prev.sec : 0;
				if (current + 1 >= durationSec) {
					setIsPlaying(false);
					return { videoId, sec: durationSec };
				}
				return { videoId, sec: current + 1 };
			});
		}, 1000);
		return () => window.clearInterval(intervalId);
	}, [isPlaying, activeVideo]);

	const activeSceneIndex = useMemo(() => {
		if (!activeVideo || activeVideo.scenes.length === 0) return 0;
		const ratio = activeVideo.durationSec > 0 ? elapsedSec / activeVideo.durationSec : 0;
		const idx = Math.floor(ratio * activeVideo.scenes.length);
		return Math.min(activeVideo.scenes.length - 1, Math.max(0, idx));
	}, [activeVideo, elapsedSec]);

	const activeScene = activeVideo?.scenes[activeSceneIndex] ?? null;

	const lightboxPhoto: ActivityPhoto | null = useMemo(() => {
		if (!lightboxPhotoId) return null;
		return (
			visiblePhotos.find((p) => p.id === lightboxPhotoId) ??
			ACTIVITY_PHOTOS.find((p) => p.id === lightboxPhotoId) ??
			null
		);
	}, [lightboxPhotoId, visiblePhotos]);

	const handleSelectVideo = (video: ActivityVideo) => {
		setSelectedVideoId(video.id);
		setPlayback({ videoId: video.id, sec: 0 });
		setIsPlaying(true);
	};

	const handleJumpScene = (sceneIdx: number) => {
		if (!activeVideo) return;
		const targetSec = Math.floor((sceneIdx / activeVideo.scenes.length) * activeVideo.durationSec);
		setPlayback({ videoId: activeVideo.id, sec: targetSec });
	};

	const handleTogglePlay = () => {
		if (!activeVideo) return;
		if (elapsedSec >= activeVideo.durationSec) {
			setPlayback({ videoId: activeVideo.id, sec: 0 });
			setIsPlaying(true);
			return;
		}
		setIsPlaying((prev) => !prev);
	};

	const handleRestart = () => {
		if (!activeVideo) return;
		setPlayback({ videoId: activeVideo.id, sec: 0 });
		setIsPlaying(true);
	};

	const handleStepLightbox = (direction: -1 | 1) => {
		const pool = visiblePhotos.length > 0 ? visiblePhotos : ACTIVITY_PHOTOS;
		const currentIdx = pool.findIndex((p) => p.id === lightboxPhotoId);
		if (currentIdx < 0) return;
		const nextIdx = (currentIdx + direction + pool.length) % pool.length;
		const nextPhoto = pool[nextIdx];
		if (nextPhoto) {
			setLightboxPhotoId(nextPhoto.id);
		}
	};

	// Keyboard shortcuts for lightbox and fullscreen video dialogs.
	useEffect(() => {
		if (!lightboxPhoto && !fullscreenVideo) return;
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				if (lightboxPhoto) {
					setLightboxPhotoId(null);
					onClearPhotoParam?.();
				}
				if (fullscreenVideo) {
					setFullscreenVideo(null);
					onClearVideoParam?.();
				}
			} else if (lightboxPhoto && event.key === 'ArrowRight') {
				const pool = visiblePhotos.length > 0 ? visiblePhotos : ACTIVITY_PHOTOS;
				const currentIdx = pool.findIndex((p) => p.id === lightboxPhoto.id);
				if (currentIdx >= 0) {
					const nextPhoto = pool[(currentIdx + 1) % pool.length];
					if (nextPhoto) setLightboxPhotoId(nextPhoto.id);
				}
			} else if (lightboxPhoto && event.key === 'ArrowLeft') {
				const pool = visiblePhotos.length > 0 ? visiblePhotos : ACTIVITY_PHOTOS;
				const currentIdx = pool.findIndex((p) => p.id === lightboxPhoto.id);
				if (currentIdx >= 0) {
					const nextPhoto = pool[(currentIdx - 1 + pool.length) % pool.length];
					if (nextPhoto) setLightboxPhotoId(nextPhoto.id);
				}
			}
		};
		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [lightboxPhoto, fullscreenVideo, visiblePhotos, onClearPhotoParam, onClearVideoParam]);

	const hasAnyMedia = visibleVideos.length > 0 || visiblePhotos.length > 0;

	return (
		<div className="bg-portal-bg">
			<PortalPageHero
				indexLabel="Halaman 04 · Media & Dokumentasi"
				breadcrumbLabel="Media & Kegiatan"
				eyebrow="Humas, Protokol & Diskominfo Provinsi Sulawesi Tengah"
				mutedHeadline="Dokumentasi resmi kegiatan pemerintahan."
				primaryHeadline="Liputan video lapangan dan arsip foto pelaksanaan program daerah."
				description="Akses rekaman video tinjauan infrastruktur, peresmian layanan publik, rapat koordinasi UMKM, serta galeri foto kegiatan resmi pemerintah provinsi."
				aside={
					<dl className="grid grid-cols-3 gap-5">
						<div className="space-y-1">
							<dt className="text-portal-muted font-mono text-xs">Video Liputan</dt>
							<dd className="font-display text-portal-fg text-2xl font-bold tabular-nums">
								{ACTIVITY_VIDEOS.length}
							</dd>
						</div>
						<div className="space-y-1">
							<dt className="text-portal-muted font-mono text-xs">Album Foto</dt>
							<dd className="font-display text-portal-fg text-2xl font-bold tabular-nums">
								{ACTIVITY_PHOTOS.length}
							</dd>
						</div>
						<div className="space-y-1">
							<dt className="text-portal-muted font-mono text-xs">Total Frame</dt>
							<dd className="font-display text-portal-accent text-2xl font-bold tabular-nums">
								{ACTIVITY_PHOTOS.reduce((acc, p) => acc + p.frameCount, 0)}
							</dd>
						</div>
					</dl>
				}
			/>

			<MediaFilterBar
				mediaKind={mediaKind}
				activeTopic={activeTopic}
				videoCount={visibleVideos.length}
				photoCount={visiblePhotos.length}
				onKindChange={setMediaKind}
				onTopicChange={setActiveTopic}
			/>

			{!hasAnyMedia && (
				<section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
					<div className="bg-portal-surface-hover flex flex-col items-start justify-between gap-4 border border-white/10 p-8 sm:flex-row sm:items-center">
						<div className="space-y-1">
							<p className="font-display text-portal-fg text-lg font-bold">
								Belum ada dokumentasi untuk kombinasi filter ini.
							</p>
							<p className="text-portal-muted text-sm">
								Atur ulang jenis media atau bidang kegiatan untuk melihat seluruh arsip video dan
								foto resmi.
							</p>
						</div>
						<button
							type="button"
							onClick={() => {
								setMediaKind('Semua Media');
								setActiveTopic('Semua Bidang');
							}}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center px-4 text-xs font-semibold whitespace-nowrap"
						>
							Reset Filter Media
						</button>
					</div>
				</section>
			)}

			{visibleVideos.length > 0 && activeVideo && (
				<MediaVideoSection
					videos={visibleVideos}
					activeVideo={activeVideo}
					activeSceneIndex={activeSceneIndex}
					elapsedSec={elapsedSec}
					isPlaying={isPlaying}
					showCaptions={showCaptions}
					onToggleCaptions={() => setShowCaptions((prev) => !prev)}
					onOpenFullscreen={setFullscreenVideo}
					onTogglePlay={handleTogglePlay}
					onRestart={handleRestart}
					onSeek={(sec) => setPlayback({ videoId: activeVideo.id, sec })}
					onJumpScene={handleJumpScene}
					onSelectVideo={handleSelectVideo}
				/>
			)}

			{visiblePhotos.length > 0 && (
				<MediaPhotoGallerySection
					photos={visiblePhotos}
					sectionIndexLabel={visibleVideos.length > 0 ? '02.' : '01.'}
					onOpenPhoto={setLightboxPhotoId}
				/>
			)}

			{lightboxPhoto && (
				<MediaPhotoLightboxModal
					photo={lightboxPhoto}
					onClose={() => {
						setLightboxPhotoId(null);
						onClearPhotoParam?.();
					}}
					onStep={handleStepLightbox}
				/>
			)}

			{fullscreenVideo && (
				<MediaFullscreenVideoModal
					video={fullscreenVideo}
					activeScene={activeScene}
					elapsedSec={elapsedSec}
					isPlaying={isPlaying}
					onTogglePlay={handleTogglePlay}
					onClose={() => {
						setFullscreenVideo(null);
						onClearVideoParam?.();
					}}
				/>
			)}
		</div>
	);
}
