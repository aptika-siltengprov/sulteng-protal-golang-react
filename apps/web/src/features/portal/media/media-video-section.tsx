import {
	RiClosedCaptioningLine,
	RiFilmLine,
	RiFullscreenLine,
	RiPauseFill,
	RiPlayFill,
	RiRestartLine
} from '@remixicon/react';
import { formatDurationSeconds } from '../model';
import type { ActivityVideo } from '../model.types';
import { ResilientImage } from '../resilient-image';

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
				isSelected ? 'bg-portal-elevated' : 'hover:bg-portal-surface-hover'
			}`}
		>
			<div className="bg-portal-elevated relative aspect-[16/10] w-28 shrink-0 overflow-hidden border border-white/15">
				<ResilientImage
					src={video.poster}
					alt={video.posterAlt}
					title={video.title}
					className="h-full w-full"
				/>
				<span className="bg-portal-bg/90 text-portal-fg absolute right-1 bottom-1 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
					{video.durationLabel}
				</span>
			</div>

			<div className="min-w-0 flex-1 space-y-1.5">
				<p className="text-portal-muted font-mono text-[11px]">
					<span className={isSelected ? 'text-portal-accent' : 'text-portal-fg-muted'}>
						{video.topic}
					</span>{' '}
					· {video.date}
				</p>
				<p className="font-display text-portal-fg group-hover:text-portal-accent text-sm leading-snug font-semibold transition-colors">
					{video.title}
				</p>
				<p className="text-portal-muted truncate text-xs">{video.location}</p>
			</div>
		</button>
	);
}

interface MediaVideoSectionProps {
	videos: ActivityVideo[];
	activeVideo: ActivityVideo;
	activeSceneIndex: number;
	elapsedSec: number;
	isPlaying: boolean;
	showCaptions: boolean;
	onToggleCaptions: () => void;
	onOpenFullscreen: (video: ActivityVideo) => void;
	onTogglePlay: () => void;
	onRestart: () => void;
	onSeek: (sec: number) => void;
	onJumpScene: (sceneIdx: number) => void;
	onSelectVideo: (video: ActivityVideo) => void;
}

export function MediaVideoSection({
	videos,
	activeVideo,
	activeSceneIndex,
	elapsedSec,
	isPlaying,
	showCaptions,
	onToggleCaptions,
	onOpenFullscreen,
	onTogglePlay,
	onRestart,
	onSeek,
	onJumpScene,
	onSelectVideo
}: MediaVideoSectionProps) {
	const activeScene = activeVideo.scenes[activeSceneIndex] ?? null;

	return (
		<section
			aria-labelledby="video-kegiatan-heading"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">01. Video Kegiatan Pemerintah</p>
						<h2
							id="video-kegiatan-heading"
							className="font-display text-portal-fg text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em]"
						>
							Liputan video &amp; dokumentasi lapangan.
						</h2>
					</div>
					<p className="text-portal-muted font-mono text-xs">
						Pemutar dokumentasi resmi dengan penanda segmen kegiatan
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="border-b border-white/10 p-6 lg:col-span-8 lg:border-r lg:border-b-0 lg:p-10">
						<div className="space-y-6">
							<div
								data-testid="active-video-stage"
								data-playing={isPlaying ? 'true' : 'false'}
								className="bg-portal-elevated relative aspect-[16/9] w-full overflow-hidden border border-white/15"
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
									className="from-portal-bg/92 via-portal-bg/30 to-portal-bg/45 pointer-events-none absolute inset-0 bg-gradient-to-t"
								/>

								<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-5">
									<span className="bg-portal-bg/85 text-portal-fg px-2.5 py-1 font-mono text-xs tabular-nums backdrop-blur-sm">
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
											onClick={onToggleCaptions}
											className={`bg-portal-bg/85 inline-flex h-9 w-9 cursor-pointer items-center justify-center border backdrop-blur-sm transition-colors ${
												showCaptions
													? 'border-portal-accent text-portal-accent'
													: 'text-portal-fg-secondary hover:text-portal-fg border-white/20'
											}`}
										>
											<RiClosedCaptioningLine className="h-4 w-4" aria-hidden="true" />
										</button>
										<button
											type="button"
											aria-label="Buka video dalam layar penuh"
											onClick={() => onOpenFullscreen(activeVideo)}
											className="bg-portal-bg/85 text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 backdrop-blur-sm transition-colors"
										>
											<RiFullscreenLine className="h-4 w-4" aria-hidden="true" />
										</button>
									</div>
								</div>

								{!isPlaying && (
									<button
										type="button"
										aria-label={`Putar video ${activeVideo.title}`}
										onClick={onTogglePlay}
										className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover focus-visible:outline-portal-fg absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/30 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4"
									>
										<RiPlayFill className="ml-0.5 h-6 w-6" aria-hidden="true" />
									</button>
								)}

								<div className="absolute inset-x-0 bottom-0 space-y-3 p-4 sm:p-5">
									{showCaptions && activeScene && (
										<div className="bg-portal-bg/80 max-w-2xl px-3.5 py-2.5 backdrop-blur-sm">
											<p className="text-portal-accent font-mono text-[11px]">
												{activeScene.label}
											</p>
											<p className="text-portal-fg mt-0.5 text-xs leading-relaxed sm:text-sm">
												{activeScene.caption}
											</p>
										</div>
									)}

									<div className="bg-portal-bg/90 flex items-center gap-3 px-3.5 py-2.5 backdrop-blur-sm">
										<button
											type="button"
											aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
											onClick={onTogglePlay}
											className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center transition-colors"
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
											onClick={onRestart}
											className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/15 transition-colors hover:border-white/40"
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
											onChange={(event) => onSeek(Number(event.target.value))}
											className="accent-portal-accent h-1.5 flex-1 cursor-pointer"
										/>

										<span
											data-testid="video-timecode"
											className="text-portal-fg shrink-0 font-mono text-xs tabular-nums"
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
											onClick={() => onJumpScene(idx)}
											className={`cursor-pointer border px-3.5 py-2.5 text-left transition-colors ${
												isCurrent
													? 'border-portal-accent bg-portal-elevated text-portal-fg'
													: 'bg-portal-surface text-portal-muted hover:text-portal-fg border-white/10 hover:border-white/25'
											}`}
										>
											<span className="block font-mono text-xs">{scene.label}</span>
										</button>
									);
								})}
							</div>

							<div className="space-y-4 border-t border-white/10 pt-5">
								<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
									<span className="text-portal-accent">{activeVideo.topic}</span>
									<span aria-hidden="true">·</span>
									<span className="tabular-nums">{activeVideo.date}</span>
									<span aria-hidden="true">·</span>
									<span>{activeVideo.location}</span>
									<span aria-hidden="true">·</span>
									<span>{activeVideo.organizer}</span>
								</div>

								<h3
									data-testid="active-video-title"
									className="font-display text-portal-fg text-2xl leading-snug font-bold tracking-[-0.025em]"
								>
									{activeVideo.title}
								</h3>

								<p className="text-portal-muted max-w-3xl text-sm leading-relaxed">
									{activeVideo.summary}
								</p>

								<p className="text-portal-fg-secondary font-mono text-xs">
									Narasumber: {activeVideo.speaker}
								</p>
							</div>
						</div>
					</div>

					<aside
						aria-label="Daftar putar video kegiatan"
						className="bg-portal-surface flex flex-col lg:col-span-4"
					>
						<div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
							<div className="text-portal-fg flex items-center gap-2 font-mono text-xs">
								<RiFilmLine className="text-portal-accent h-4 w-4" aria-hidden="true" />
								<span>Daftar Putar Video ({videos.length})</span>
							</div>
							<span className="text-portal-muted font-mono text-xs">HD 1080p</span>
						</div>

						<div className="divide-y divide-white/10">
							{videos.map((video) => (
								<MediaPlaylistItem
									key={video.id}
									video={video}
									isSelected={video.id === activeVideo.id}
									onSelect={onSelectVideo}
								/>
							))}
						</div>
					</aside>
				</div>
			</div>
		</section>
	);
}
