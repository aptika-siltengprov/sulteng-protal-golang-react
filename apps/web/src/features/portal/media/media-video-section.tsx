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
											onClick={onToggleCaptions}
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
											onClick={() => onOpenFullscreen(activeVideo)}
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
										onClick={onTogglePlay}
										className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/30 bg-[#FF4D24] text-[#0B0B0C] transition-transform duration-150 hover:scale-105 hover:bg-[#FF623D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4F4F0]"
									>
										<RiPlayFill className="ml-0.5 h-6 w-6" aria-hidden="true" />
									</button>
								)}

								<div className="absolute inset-x-0 bottom-0 space-y-3 p-4 sm:p-5">
									{showCaptions && activeScene && (
										<div className="max-w-2xl bg-[#0B0B0C]/80 px-3.5 py-2.5 backdrop-blur-sm">
											<p className="font-mono text-[11px] text-[#FF4D24]">{activeScene.label}</p>
											<p className="mt-0.5 text-xs leading-relaxed text-[#F4F4F0] sm:text-sm">
												{activeScene.caption}
											</p>
										</div>
									)}

									<div className="flex items-center gap-3 bg-[#0B0B0C]/90 px-3.5 py-2.5 backdrop-blur-sm">
										<button
											type="button"
											aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
											onClick={onTogglePlay}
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
											onClick={onRestart}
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
											onChange={(event) => onSeek(Number(event.target.value))}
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
											onClick={() => onJumpScene(idx)}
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
								<span>Daftar Putar Video ({videos.length})</span>
							</div>
							<span className="font-mono text-xs text-[#8E8E95]">HD 1080p</span>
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
