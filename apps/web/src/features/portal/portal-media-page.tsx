import {
	RiArrowLeftSLine,
	RiArrowRightSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiClosedCaptioningLine,
	RiFilmLine,
	RiFullscreenLine,
	RiImageLine,
	RiPauseFill,
	RiPlayFill,
	RiRestartLine
} from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import { filterMediaCollections, formatDurationSeconds } from './model';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS, MEDIA_KIND_FILTERS, MEDIA_TOPICS } from './model.data';
import type {
	ActivityPhoto,
	ActivityVideo,
	MediaKindFilter,
	MediaTopic,
	PortalRoute
} from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { ResilientImage } from './resilient-image';
import { Reveal } from './reveal';

interface PortalMediaContentProps {
	onNavigate: (route: PortalRoute) => void;
	initialSelectedVideoId: string | null;
	initialSelectedPhotoId: string | null;
}

export function PortalMediaPage() {
	const { navigate, initialMediaVideoId, initialMediaPhotoId } = usePortal();

	return (
		<PortalMediaContent
			key={`${initialMediaVideoId ?? ''}:${initialMediaPhotoId ?? ''}`}
			onNavigate={navigate}
			initialSelectedVideoId={initialMediaVideoId}
			initialSelectedPhotoId={initialMediaPhotoId}
		/>
	);
}

interface MediaPlaylistItemProps {
	video: ActivityVideo;
	isSelected: boolean;
	onSelect: (video: ActivityVideo) => void;
}

function MediaPlaylistItem({ video, isSelected, onSelect }: MediaPlaylistItemProps) {
	return (
		<button
			type="button"
			onClick={() => onSelect(video)}
			aria-pressed={isSelected}
			className={`group flex w-full cursor-pointer items-start gap-4 px-6 py-5 text-left transition-colors ${
				isSelected ? 'bg-[#16161B]' : 'hover:bg-[#121216]'
			}`}
		>
			<div className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden border border-white/15 bg-[#131316]">
				<ResilientImage
					src={video.poster}
					alt={video.posterAlt}
					title={video.title}
					className="h-full w-full"
				/>
				<span className="absolute right-1 bottom-1 bg-[#0B0B0C]/90 px-1.5 py-0.5 font-mono text-[10px] text-[#F4F4F0] tabular-nums">
					{video.durationLabel}
				</span>
			</div>

			<div className="min-w-0 flex-1 space-y-1.5">
				<p className="font-mono text-[11px] text-[#8E8E95]">
					<span className={isSelected ? 'text-[#FF4D24]' : 'text-[#A1A1AA]'}>{video.topic}</span> ·{' '}
					{video.date}
				</p>
				<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24]">
					{video.title}
				</p>
				<p className="truncate text-xs text-[#8E8E95]">{video.location}</p>
			</div>
		</button>
	);
}

interface MediaPhotoCardProps {
	photo: ActivityPhoto;
	delayMs: number;
	onOpen: (photoId: string) => void;
}

function MediaPhotoCard({ photo, delayMs, onOpen }: MediaPhotoCardProps) {
	return (
		<Reveal
			delayMs={delayMs}
			className="group flex flex-col justify-between gap-5 border-b border-white/10 p-6 md:odd:border-r md:odd:border-white/10 lg:p-8 lg:odd:border-r-0 lg:[&:not(:nth-child(3n))]:border-r lg:[&:not(:nth-child(3n))]:border-white/10"
		>
			<div className="space-y-4">
				<button
					type="button"
					onClick={() => onOpen(photo.id)}
					aria-label={`Buka foto kegiatan: ${photo.title}`}
					className="block aspect-[16/10] w-full cursor-pointer overflow-hidden border border-white/10 bg-[#131316] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24]"
				>
					<ResilientImage
						src={photo.image}
						alt={photo.imageAlt}
						title={photo.title}
						className="h-full w-full"
						imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
					/>
				</button>

				<div className="space-y-2">
					<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
						<span className="text-[#FF4D24]">{photo.topic}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">{photo.date}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">{photo.frameCount} Foto</span>
					</div>

					<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
						{photo.title}
					</h3>

					<p className="text-xs leading-relaxed text-[#8E8E95]">{photo.caption}</p>
				</div>
			</div>

			<div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
				<div className="min-w-0 space-y-0.5 text-xs">
					<p className="truncate font-medium text-[#D4D4D8]">{photo.location}</p>
					<p className="truncate font-mono text-[11px] text-[#8E8E95]">
						{photo.code} · {photo.organizer}
					</p>
				</div>

				<button
					type="button"
					onClick={() => onOpen(photo.id)}
					className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
				>
					<span>Buka Foto</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

function PortalMediaContent({
	onNavigate,
	initialSelectedVideoId,
	initialSelectedPhotoId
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
				setLightboxPhotoId(null);
				setFullscreenVideo(null);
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
	}, [lightboxPhoto, fullscreenVideo, visiblePhotos]);

	const hasAnyMedia = visibleVideos.length > 0 || visiblePhotos.length > 0;

	return (
		<div className="bg-[#0B0B0C]">
			<PortalPageHero
				indexLabel="Halaman 04 · Media & Dokumentasi"
				breadcrumbLabel="Media & Kegiatan"
				eyebrow="Humas, Protokol & Diskominfo Provinsi Sulawesi Tengah"
				mutedHeadline="Dokumentasi resmi kegiatan pemerintahan."
				primaryHeadline="Liputan video lapangan dan arsip foto pelaksanaan program daerah."
				description="Akses rekaman video tinjauan infrastruktur, peresmian layanan publik, rapat koordinasi UMKM, serta galeri foto kegiatan resmi pemerintah provinsi."
				onNavigate={onNavigate}
				aside={
					<dl className="grid grid-cols-3 gap-5">
						<div className="space-y-1">
							<dt className="font-mono text-xs text-[#8E8E95]">Video Liputan</dt>
							<dd className="font-display text-2xl font-bold text-[#F4F4F0] tabular-nums">
								{ACTIVITY_VIDEOS.length}
							</dd>
						</div>
						<div className="space-y-1">
							<dt className="font-mono text-xs text-[#8E8E95]">Album Foto</dt>
							<dd className="font-display text-2xl font-bold text-[#F4F4F0] tabular-nums">
								{ACTIVITY_PHOTOS.length}
							</dd>
						</div>
						<div className="space-y-1">
							<dt className="font-mono text-xs text-[#8E8E95]">Total Frame</dt>
							<dd className="font-display text-2xl font-bold text-[#FF4D24] tabular-nums">
								{ACTIVITY_PHOTOS.reduce((acc, p) => acc + p.frameCount, 0)}
							</dd>
						</div>
					</dl>
				}
			/>

			<section aria-label="Saring media kegiatan" className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3.5 px-6 py-4 lg:flex-row lg:items-center lg:px-10">
					<div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
						<div
							role="group"
							aria-label="Pilih jenis media kegiatan"
							className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 bg-[#131316] p-1"
						>
							{MEDIA_KIND_FILTERS.map((kind) => {
								const isActive = mediaKind === kind;
								return (
									<button
										key={kind}
										type="button"
										aria-pressed={isActive}
										onClick={() => setMediaKind(kind)}
										className={`h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] sm:px-3.5 ${
											isActive
												? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{kind}
									</button>
								);
							})}
						</div>

						<div
							role="group"
							aria-label="Saring berdasarkan bidang kegiatan"
							className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 bg-[#131316] p-1"
						>
							{MEDIA_TOPICS.map((topic) => {
								const isActive = activeTopic === topic;
								return (
									<button
										key={topic}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveTopic(topic)}
										className={`h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] sm:px-3 ${
											isActive
												? 'bg-[#F4F4F0] text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{topic}
									</button>
								);
							})}
						</div>
					</div>

					<p data-testid="media-count" className="font-mono text-xs text-[#8E8E95] tabular-nums">
						Menampilkan {visibleVideos.length} video · {visiblePhotos.length} album foto kegiatan
					</p>
				</div>
			</section>

			{!hasAnyMedia && (
				<section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
					<div className="flex flex-col items-start justify-between gap-4 border border-white/10 bg-[#111114] p-8 sm:flex-row sm:items-center">
						<div className="space-y-1">
							<p className="font-display text-lg font-bold text-[#F4F4F0]">
								Belum ada dokumentasi untuk kombinasi filter ini.
							</p>
							<p className="text-sm text-[#8E8E95]">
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
							className="inline-flex h-10 shrink-0 cursor-pointer items-center bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] hover:bg-[#FF623D]"
						>
							Reset Filter Media
						</button>
					</div>
				</section>
			)}

			{visibleVideos.length > 0 && activeVideo && (
				<section
					aria-labelledby="video-kegiatan-heading"
					className="border-b border-white/10 bg-[#0B0B0C]"
				>
					<div className="mx-auto max-w-[1440px]">
						<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
							<div className="space-y-2">
								<p className="font-mono text-xs text-[#FF4D24]">01. Video Kegiatan Pemerintah</p>
								<h2
									id="video-kegiatan-heading"
									className="font-display text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em] text-[#F4F4F0]"
								>
									Liputan video &amp; dokumentasi lapangan.
								</h2>
							</div>
							<p className="font-mono text-xs text-[#8E8E95]">
								Pemutar dokumentasi resmi dengan penanda segmen kegiatan
							</p>
						</div>

						<div className="grid grid-cols-1 lg:grid-cols-12">
							<div className="border-b border-white/10 p-6 lg:col-span-8 lg:border-r lg:border-b-0 lg:p-10">
								<div className="space-y-6">
									<div
										data-testid="active-video-stage"
										data-playing={isPlaying ? 'true' : 'false'}
										className="relative aspect-[16/9] w-full overflow-hidden border border-white/15 bg-[#131316]"
									>
										<div
											className={`h-full w-full transition-transform duration-1000 ease-out ${
												isPlaying ? 'scale-[1.06]' : 'scale-100'
											}`}
										>
											<ResilientImage
												key={`${activeVideo.id}-${activeSceneIndex}`}
												src={activeScene?.image ?? activeVideo.poster}
												alt={activeScene?.imageAlt ?? activeVideo.posterAlt}
												title={activeVideo.title}
												priority
												className="h-full w-full"
											/>
										</div>

										<div
											aria-hidden="true"
											className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/92 via-[#0B0B0C]/30 to-[#0B0B0C]/45"
										/>

										<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-5">
											<span className="bg-[#0B0B0C]/85 px-2.5 py-1 font-mono text-xs text-[#F4F4F0] tabular-nums backdrop-blur-sm">
												{activeVideo.code} · {activeVideo.topic} ·{' '}
												{isPlaying ? 'DIPUTAR' : 'SIAP PUTAR'}
											</span>

											<div className="flex items-center gap-1.5">
												<button
													type="button"
													aria-label={
														showCaptions ? 'Sembunyikan teks narasi' : 'Tampilkan teks narasi'
													}
													aria-pressed={showCaptions}
													onClick={() => setShowCaptions((prev) => !prev)}
													className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center border bg-[#0B0B0C]/85 backdrop-blur-sm transition-colors ${
														showCaptions
															? 'border-[#FF4D24] text-[#FF4D24]'
															: 'border-white/20 text-[#D4D4D8] hover:text-[#F4F4F0]'
													}`}
												>
													<RiClosedCaptioningLine className="h-4 w-4" aria-hidden="true" />
												</button>
												<button
													type="button"
													aria-label="Buka video dalam layar penuh"
													onClick={() => setFullscreenVideo(activeVideo)}
													className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 bg-[#0B0B0C]/85 text-[#F4F4F0] backdrop-blur-sm transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
												>
													<RiFullscreenLine className="h-4 w-4" aria-hidden="true" />
												</button>
											</div>
										</div>

										{!isPlaying && (
											<button
												type="button"
												aria-label={`Putar video ${activeVideo.title}`}
												onClick={handleTogglePlay}
												className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/30 bg-[#FF4D24] text-[#0B0B0C] transition-transform duration-150 hover:scale-105 hover:bg-[#FF623D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4F4F0]"
											>
												<RiPlayFill className="ml-0.5 h-6 w-6" aria-hidden="true" />
											</button>
										)}

										<div className="absolute inset-x-0 bottom-0 space-y-3 p-4 sm:p-5">
											{showCaptions && activeScene && (
												<div className="max-w-2xl bg-[#0B0B0C]/80 px-3.5 py-2.5 backdrop-blur-sm">
													<p className="font-mono text-[11px] text-[#FF4D24]">
														{activeScene.label}
													</p>
													<p className="mt-0.5 text-xs leading-relaxed text-[#F4F4F0] sm:text-sm">
														{activeScene.caption}
													</p>
												</div>
											)}

											<div className="flex items-center gap-3 bg-[#0B0B0C]/90 px-3.5 py-2.5 backdrop-blur-sm">
												<button
													type="button"
													aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
													onClick={handleTogglePlay}
													className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center bg-[#FF4D24] text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
												>
													{isPlaying ? (
														<RiPauseFill className="h-4 w-4" aria-hidden="true" />
													) : (
														<RiPlayFill className="ml-0.5 h-4 w-4" aria-hidden="true" />
													)}
												</button>

												<button
													type="button"
													aria-label="Ulangi video dari awal"
													onClick={handleRestart}
													className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
												>
													<RiRestartLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>

												<label htmlFor="video-timeline-scrubber" className="sr-only">
													Posisi durasi video
												</label>
												<input
													id="video-timeline-scrubber"
													type="range"
													min={0}
													max={activeVideo.durationSec}
													value={elapsedSec}
													onChange={(event) =>
														setPlayback({
															videoId: activeVideo.id,
															sec: Number(event.target.value)
														})
													}
													className="h-1.5 flex-1 cursor-pointer accent-[#FF4D24]"
												/>

												<span
													data-testid="video-timecode"
													className="shrink-0 font-mono text-xs text-[#F4F4F0] tabular-nums"
												>
													{formatDurationSeconds(elapsedSec)} / {activeVideo.durationLabel}
												</span>
											</div>
										</div>
									</div>

									<div
										role="group"
										aria-label="Segmen bab video kegiatan"
										className="grid grid-cols-1 gap-2 sm:grid-cols-3"
									>
										{activeVideo.scenes.map((scene, idx) => {
											const isCurrent = idx === activeSceneIndex;
											return (
												<button
													key={scene.label}
													type="button"
													aria-pressed={isCurrent}
													onClick={() => handleJumpScene(idx)}
													className={`cursor-pointer border px-3.5 py-2.5 text-left transition-colors ${
														isCurrent
															? 'border-[#FF4D24] bg-[#131316] text-[#F4F4F0]'
															: 'border-white/10 bg-[#0E0E11] text-[#8E8E95] hover:border-white/25 hover:text-[#F4F4F0]'
													}`}
												>
													<span className="block font-mono text-xs">{scene.label}</span>
												</button>
											);
										})}
									</div>

									<div className="space-y-4 border-t border-white/10 pt-5">
										<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
											<span className="text-[#FF4D24]">{activeVideo.topic}</span>
											<span aria-hidden="true">·</span>
											<span className="tabular-nums">{activeVideo.date}</span>
											<span aria-hidden="true">·</span>
											<span>{activeVideo.location}</span>
											<span aria-hidden="true">·</span>
											<span>{activeVideo.organizer}</span>
										</div>

										<h3
											data-testid="active-video-title"
											className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-[#F4F4F0]"
										>
											{activeVideo.title}
										</h3>

										<p className="max-w-3xl text-sm leading-relaxed text-[#8E8E95]">
											{activeVideo.summary}
										</p>

										<p className="font-mono text-xs text-[#D4D4D8]">
											Narasumber: {activeVideo.speaker}
										</p>
									</div>
								</div>
							</div>

							<aside
								aria-label="Daftar putar video kegiatan"
								className="flex flex-col bg-[#0E0E11] lg:col-span-4"
							>
								<div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
									<div className="flex items-center gap-2 font-mono text-xs text-[#F4F4F0]">
										<RiFilmLine className="h-4 w-4 text-[#FF4D24]" aria-hidden="true" />
										<span>Daftar Putar Video ({visibleVideos.length})</span>
									</div>
									<span className="font-mono text-xs text-[#8E8E95]">HD 1080p</span>
								</div>

								<div className="divide-y divide-white/10">
									{visibleVideos.map((video) => (
										<MediaPlaylistItem
											key={video.id}
											video={video}
											isSelected={video.id === activeVideo.id}
											onSelect={handleSelectVideo}
										/>
									))}
								</div>
							</aside>
						</div>
					</div>
				</section>
			)}

			{visiblePhotos.length > 0 && (
				<section aria-labelledby="foto-kegiatan-heading" className="bg-[#0B0B0C]">
					<div className="mx-auto max-w-[1440px]">
						<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
							<div className="space-y-2">
								<p className="font-mono text-xs text-[#FF4D24]">
									{visibleVideos.length > 0 ? '02.' : '01.'} Galeri Foto Kegiatan Lapangan
								</p>
								<h2
									id="foto-kegiatan-heading"
									className="font-display text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em] text-[#F4F4F0]"
								>
									Arsip foto dokumentasi resmi perangkat daerah.
								</h2>
							</div>
							<div className="flex items-center gap-2 font-mono text-xs text-[#8E8E95]">
								<RiImageLine className="h-4 w-4 text-[#FF4D24]" aria-hidden="true" />
								<span>Klik foto untuk membuka penampil resolusi penuh</span>
							</div>
						</div>

						<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0">
							{visiblePhotos.map((photo, idx) => (
								<MediaPhotoCard
									key={photo.id}
									photo={photo}
									delayMs={idx * 45}
									onOpen={setLightboxPhotoId}
								/>
							))}
						</div>
					</div>
				</section>
			)}

			{lightboxPhoto && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm sm:p-6"
					role="dialog"
					aria-modal="true"
					aria-labelledby="photo-lightbox-title"
					onClick={(event) => {
						if (event.target === event.currentTarget) {
							setLightboxPhotoId(null);
						}
					}}
				>
					<div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#0B0B0C] text-[#F4F4F0] shadow-2xl">
						<div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
									{lightboxPhoto.code} · {lightboxPhoto.topic} · {lightboxPhoto.date} ·{' '}
									{lightboxPhoto.frameCount} Foto
								</p>
								<h2
									id="photo-lightbox-title"
									className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-xl"
								>
									{lightboxPhoto.title}
								</h2>
							</div>

							<button
								type="button"
								aria-label="Tutup penampil foto"
								onClick={() => setLightboxPhotoId(null)}
								className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/40 hover:text-[#F4F4F0]"
							>
								<RiCloseLine className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>

						<div className="space-y-4 p-5 sm:px-6 sm:py-5">
							<div className="aspect-[16/9] max-h-[46vh] w-full overflow-hidden border border-white/10 bg-[#131316]">
								<ResilientImage
									src={lightboxPhoto.image}
									alt={lightboxPhoto.imageAlt}
									title={lightboxPhoto.title}
									className="h-full w-full"
								/>
							</div>

							<p className="text-sm leading-relaxed text-[#D4D4D8]">{lightboxPhoto.caption}</p>

							<dl className="grid grid-cols-1 gap-3 border-y border-white/10 py-3.5 text-xs sm:grid-cols-3">
								<div>
									<dt className="text-[#8E8E95]">Lokasi Kegiatan</dt>
									<dd className="mt-1 font-medium text-[#F4F4F0]">{lightboxPhoto.location}</dd>
								</div>
								<div>
									<dt className="text-[#8E8E95]">Unit Penyelenggara</dt>
									<dd className="mt-1 text-[#F4F4F0]">{lightboxPhoto.organizer}</dd>
								</div>
								<div>
									<dt className="text-[#8E8E95]">Dokumentasi Oleh</dt>
									<dd className="mt-1 font-mono text-[#F4F4F0]">{lightboxPhoto.photographer}</dd>
								</div>
							</dl>

							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex items-center gap-2">
									<button
										type="button"
										aria-label="Foto kegiatan sebelumnya"
										onClick={() => handleStepLightbox(-1)}
										className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium text-[#F4F4F0] hover:border-[#FF4D24] hover:text-[#FF4D24]"
									>
										<RiArrowLeftSLine className="h-4 w-4" aria-hidden="true" />
										<span>Sebelumnya</span>
									</button>
									<button
										type="button"
										aria-label="Foto kegiatan berikutnya"
										onClick={() => handleStepLightbox(1)}
										className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium text-[#F4F4F0] hover:border-[#FF4D24] hover:text-[#FF4D24]"
									>
										<span>Berikutnya</span>
										<RiArrowRightSLine className="h-4 w-4" aria-hidden="true" />
									</button>
								</div>

								<button
									type="button"
									onClick={() => setLightboxPhotoId(null)}
									className="inline-flex h-10 cursor-pointer items-center bg-[#F4F4F0] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF4D24]"
								>
									Tutup Galeri
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{fullscreenVideo && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
					role="dialog"
					aria-modal="true"
					aria-labelledby="video-modal-title"
					onClick={(event) => {
						if (event.target === event.currentTarget) {
							setFullscreenVideo(null);
						}
					}}
				>
					<div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#0B0B0C] text-[#F4F4F0] shadow-2xl">
						<div className="flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
									{fullscreenVideo.code} · {fullscreenVideo.topic} · {fullscreenVideo.durationLabel}
								</p>
								<h2
									id="video-modal-title"
									className="font-display text-xl leading-snug font-bold text-[#F4F4F0] sm:text-2xl"
								>
									{fullscreenVideo.title}
								</h2>
							</div>
							<button
								type="button"
								aria-label="Tutup layar penuh video"
								onClick={() => setFullscreenVideo(null)}
								className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/40 hover:text-[#F4F4F0]"
							>
								<RiCloseLine className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>

						<div className="space-y-5 p-5 sm:p-6">
							<div className="relative aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
								<ResilientImage
									src={activeScene?.image ?? fullscreenVideo.poster}
									alt={activeScene?.imageAlt ?? fullscreenVideo.posterAlt}
									title={fullscreenVideo.title}
									className="h-full w-full"
								/>
								<div
									aria-hidden="true"
									className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-transparent to-transparent"
								/>
								{activeScene && (
									<div className="absolute inset-x-0 bottom-0 p-5">
										<p className="font-mono text-xs text-[#FF4D24]">{activeScene.label}</p>
										<p className="mt-1 text-sm text-[#F4F4F0]">{activeScene.caption}</p>
									</div>
								)}
							</div>

							<div className="flex flex-wrap items-center justify-between gap-4">
								<div className="flex items-center gap-3">
									<button
										type="button"
										onClick={handleTogglePlay}
										className="inline-flex h-10 cursor-pointer items-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
									>
										{isPlaying ? (
											<>
												<RiPauseFill className="h-4 w-4" aria-hidden="true" />
												<span>Jeda Video</span>
											</>
										) : (
											<>
												<RiPlayFill className="h-4 w-4" aria-hidden="true" />
												<span>Putar Video</span>
											</>
										)}
									</button>
									<span className="font-mono text-xs text-[#8E8E95] tabular-nums">
										{formatDurationSeconds(elapsedSec)} / {fullscreenVideo.durationLabel}
									</span>
								</div>

								<button
									type="button"
									onClick={() => setFullscreenVideo(null)}
									className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#F4F4F0] hover:border-white/40"
								>
									Tutup
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
