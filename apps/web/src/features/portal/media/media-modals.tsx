import {
	RiArrowLeftSLine,
	RiArrowRightSLine,
	RiCloseLine,
	RiPauseFill,
	RiPlayFill
} from '@remixicon/react';
import { formatDurationSeconds } from '../model';
import type { ActivityPhoto, ActivityVideo } from '../model.types';
import { ResilientImage } from '../resilient-image';

interface MediaPhotoLightboxModalProps {
	photo: ActivityPhoto;
	onClose: () => void;
	onStep: (direction: -1 | 1) => void;
}

export function MediaPhotoLightboxModal({ photo, onClose, onStep }: MediaPhotoLightboxModalProps) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm sm:p-6"
			role="dialog"
			aria-modal="true"
			aria-labelledby="photo-lightbox-title"
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
		>
			<div className="bg-portal-bg text-portal-fg max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 shadow-2xl">
				<div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
					<div className="space-y-1">
						<p className="text-portal-accent font-mono text-xs tabular-nums">
							{photo.code} · {photo.topic} · {photo.date} · {photo.frameCount} Foto
						</p>
						<h2
							id="photo-lightbox-title"
							className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl"
						>
							{photo.title}
						</h2>
					</div>

					<button
						type="button"
						aria-label="Tutup penampil foto"
						onClick={onClose}
						className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/40"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-4 p-5 sm:px-6 sm:py-5">
					<div className="bg-portal-elevated aspect-[16/9] max-h-[46vh] w-full overflow-hidden border border-white/10">
						<ResilientImage
							src={photo.image}
							alt={photo.imageAlt}
							title={photo.title}
							className="h-full w-full"
						/>
					</div>

					<p className="text-portal-fg-secondary text-sm leading-relaxed">{photo.caption}</p>

					<dl className="grid grid-cols-1 gap-3 border-y border-white/10 py-3.5 text-xs sm:grid-cols-3">
						<div>
							<dt className="text-portal-muted">Lokasi Kegiatan</dt>
							<dd className="text-portal-fg mt-1 font-medium">{photo.location}</dd>
						</div>
						<div>
							<dt className="text-portal-muted">Unit Penyelenggara</dt>
							<dd className="text-portal-fg mt-1">{photo.organizer}</dd>
						</div>
						<div>
							<dt className="text-portal-muted">Dokumentasi Oleh</dt>
							<dd className="text-portal-fg mt-1 font-mono">{photo.photographer}</dd>
						</div>
					</dl>

					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex items-center gap-2">
							<button
								type="button"
								aria-label="Foto kegiatan sebelumnya"
								onClick={() => onStep(-1)}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium"
							>
								<RiArrowLeftSLine className="h-4 w-4" aria-hidden="true" />
								<span>Sebelumnya</span>
							</button>
							<button
								type="button"
								aria-label="Foto kegiatan berikutnya"
								onClick={() => onStep(1)}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium"
							>
								<span>Berikutnya</span>
								<RiArrowRightSLine className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>

						<button
							type="button"
							onClick={onClose}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 cursor-pointer items-center px-5 text-xs font-semibold"
						>
							Tutup Galeri
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

interface MediaFullscreenVideoModalProps {
	video: ActivityVideo;
	activeScene: ActivityVideo['scenes'][number] | null;
	elapsedSec: number;
	isPlaying: boolean;
	onTogglePlay: () => void;
	onClose: () => void;
}

export function MediaFullscreenVideoModal({
	video,
	activeScene,
	elapsedSec,
	isPlaying,
	onTogglePlay,
	onClose
}: MediaFullscreenVideoModalProps) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
			role="dialog"
			aria-modal="true"
			aria-labelledby="video-modal-title"
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
		>
			<div className="bg-portal-bg text-portal-fg max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-white/15 shadow-2xl">
				<div className="flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
					<div className="space-y-1">
						<p className="text-portal-accent font-mono text-xs tabular-nums">
							{video.code} · {video.topic} · {video.durationLabel}
						</p>
						<h2
							id="video-modal-title"
							className="font-display text-portal-fg text-xl leading-snug font-bold sm:text-2xl"
						>
							{video.title}
						</h2>
					</div>
					<button
						type="button"
						aria-label="Tutup layar penuh video"
						onClick={onClose}
						className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/40"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-5 p-5 sm:p-6">
					<div className="bg-portal-elevated relative aspect-[16/9] w-full overflow-hidden border border-white/10">
						<ResilientImage
							src={activeScene?.image ?? video.poster}
							alt={activeScene?.imageAlt ?? video.posterAlt}
							title={video.title}
							className="h-full w-full"
						/>
						<div
							aria-hidden="true"
							className="from-portal-bg/90 pointer-events-none absolute inset-0 bg-gradient-to-t via-transparent to-transparent"
						/>
						{activeScene && (
							<div className="absolute inset-x-0 bottom-0 p-5">
								<p className="text-portal-accent font-mono text-xs">{activeScene.label}</p>
								<p className="text-portal-fg mt-1 text-sm">{activeScene.caption}</p>
							</div>
						)}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-4">
						<div className="flex items-center gap-3">
							<button
								type="button"
								onClick={onTogglePlay}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-2 px-4 text-xs font-semibold"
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
							<span className="text-portal-muted font-mono text-xs tabular-nums">
								{formatDurationSeconds(elapsedSec)} / {video.durationLabel}
							</span>
						</div>

						<button
							type="button"
							onClick={onClose}
							className="text-portal-fg inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium hover:border-white/40"
						>
							Tutup
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
