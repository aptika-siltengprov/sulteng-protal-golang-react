import {
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiCloseLine,
	RiExternalLinkLine,
	RiFilmLine,
	RiPauseFill,
	RiPlayFill,
	RiRestartLine
} from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import { formatDurationSeconds } from '../model';
import { parseVideoEmbed, type ArticleVideoBlock } from '../model.article-blocks';
import { ResilientImage } from '../resilient-image';

function parseDurationLabelToSeconds(label?: string): number {
	if (!label) return 90;
	const parts = label.split(':').map((n) => Number(n));
	if (parts.length === 2 && parts.every((n) => Number.isFinite(n))) {
		return Math.max(10, parts[0]! * 60 + parts[1]!);
	}
	return 90;
}

export function VideoBlockView({ block }: { block: ArticleVideoBlock }) {
	const parsed = useMemo(
		() => parseVideoEmbed(block.sourceType, block.url, block.orientation),
		[block.sourceType, block.url, block.orientation]
	);

	const isPortrait = block.orientation === 'portrait' || parsed.isPortraitRecommended;
	const totalSec = useMemo(
		() => parseDurationLabelToSeconds(block.durationLabel),
		[block.durationLabel]
	);

	const [embedActive, setEmbedActive] = useState(false);
	const [nativePlaying, setNativePlaying] = useState(false);
	const [elapsedSec, setElapsedSec] = useState(0);
	const [activeChapterIdx, setActiveChapterIdx] = useState(0);
	const [transcriptOpen, setTranscriptOpen] = useState(false);

	const isInteractiveDocumentaryFallback = parsed.provider === 'native' && !parsed.embedUrl;

	useEffect(() => {
		if (!nativePlaying || !isInteractiveDocumentaryFallback) return;
		const timer = window.setInterval(() => {
			setElapsedSec((prev) => {
				if (prev + 1 >= totalSec) {
					setNativePlaying(false);
					return totalSec;
				}
				return prev + 1;
			});
		}, 1000);
		return () => window.clearInterval(timer);
	}, [nativePlaying, isInteractiveDocumentaryFallback, totalSec]);

	const handleJumpChapter = (idx: number) => {
		setActiveChapterIdx(idx);
		if (block.chapters && block.chapters.length > 0) {
			const targetSec = Math.floor((idx / block.chapters.length) * totalSec);
			setElapsedSec(targetSec);
		}
		if (
			parsed.provider === 'youtube' ||
			parsed.provider === 'vimeo' ||
			parsed.provider === 'embed'
		) {
			setEmbedActive(true);
		} else if (isInteractiveDocumentaryFallback) {
			setNativePlaying(true);
		}
	};

	const renderPlayerStage = () => {
		if (parsed.provider === 'native' && parsed.embedUrl) {
			return (
				<div
					className={`relative overflow-hidden border border-white/15 bg-[#070709] ${
						isPortrait ? 'mx-auto aspect-[9/16] w-full max-w-[300px]' : 'aspect-[16/9] w-full'
					}`}
				>
					<video
						src={parsed.embedUrl}
						poster={block.poster}
						controls
						playsInline
						className="h-full w-full object-cover"
					>
						Browser Anda belum mendukung pemutar video HTML5.
					</video>
				</div>
			);
		}

		if (parsed.provider !== 'native' && parsed.isValid && parsed.embedUrl) {
			if (embedActive) {
				return (
					<div
						data-testid={`video-iframe-wrap-${block.id}`}
						className={`relative overflow-hidden border border-white/15 bg-[#070709] ${
							isPortrait ? 'mx-auto aspect-[9/16] w-full max-w-[300px]' : 'aspect-[16/9] w-full'
						}`}
					>
						<iframe
							src={parsed.embedUrl}
							title={block.title}
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowFullScreen
							referrerPolicy="strict-origin-when-cross-origin"
							className="h-full w-full border-0"
						/>
						<button
							type="button"
							onClick={() => setEmbedActive(false)}
							aria-label="Kembali ke tampilan poster video"
							className="absolute top-3 right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/25 bg-[#0B0B0C]/90 text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				);
			}

			return (
				<div
					className={`group relative overflow-hidden border border-white/15 bg-[#131316] ${
						isPortrait ? 'mx-auto aspect-[9/16] w-full max-w-[300px]' : 'aspect-[16/9] w-full'
					}`}
				>
					<ResilientImage
						src={block.poster}
						alt={block.posterAlt}
						title={block.title}
						className="h-full w-full"
						imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
					/>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/30 to-[#0B0B0C]/45"
					/>

					<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3.5">
						<span className="bg-[#0B0B0C]/85 px-2.5 py-1 font-mono text-[11px] text-[#F4F4F0] backdrop-blur-sm">
							{parsed.providerLabel}
						</span>
						{block.durationLabel && (
							<span className="bg-[#0B0B0C]/85 px-2 py-1 font-mono text-[11px] text-[#F4F4F0] tabular-nums backdrop-blur-sm">
								{block.durationLabel}
							</span>
						)}
					</div>

					<button
						type="button"
						onClick={() => setEmbedActive(true)}
						aria-label={`Putar video embed: ${block.title}`}
						className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/30 bg-[#FF4D24] text-[#0B0B0C] transition-transform duration-150 hover:scale-105 hover:bg-[#FF623D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4F4F0]"
					>
						<RiPlayFill className="ml-0.5 h-6 w-6" aria-hidden="true" />
					</button>

					<div className="absolute inset-x-0 bottom-0 p-3.5">
						<p className="font-mono text-[11px] text-[#D4D4D8]">
							Klik putar untuk memuat pemutar {parsed.provider === 'youtube' ? 'YouTube' : 'video'}
						</p>
					</div>
				</div>
			);
		}

		const activeChapter = block.chapters?.[activeChapterIdx];
		return (
			<div
				data-testid={`native-video-stage-${block.id}`}
				data-playing={nativePlaying ? 'true' : 'false'}
				className={`relative overflow-hidden border border-white/15 bg-[#131316] ${
					isPortrait ? 'mx-auto aspect-[9/16] w-full max-w-[300px]' : 'aspect-[16/9] w-full'
				}`}
			>
				<div
					className={`h-full w-full transition-transform duration-1000 ease-out ${
						nativePlaying ? 'scale-[1.06]' : 'scale-100'
					}`}
				>
					<ResilientImage
						src={block.poster}
						alt={block.posterAlt}
						title={block.title}
						className="h-full w-full"
					/>
				</div>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/92 via-[#0B0B0C]/25 to-[#0B0B0C]/40"
				/>

				<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3.5">
					<span className="bg-[#0B0B0C]/85 px-2.5 py-1 font-mono text-[11px] text-[#F4F4F0] backdrop-blur-sm">
						{parsed.providerLabel} · {nativePlaying ? 'DIPUTAR' : 'SIAP'}
					</span>
				</div>

				{!nativePlaying && (
					<button
						type="button"
						aria-label={`Putar video: ${block.title}`}
						onClick={() => {
							if (elapsedSec >= totalSec) setElapsedSec(0);
							setNativePlaying(true);
						}}
						className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/30 bg-[#FF4D24] text-[#0B0B0C] transition-transform duration-150 hover:scale-105"
					>
						<RiPlayFill className="ml-0.5 h-6 w-6" aria-hidden="true" />
					</button>
				)}

				<div className="absolute inset-x-0 bottom-0 space-y-2.5 p-3">
					{activeChapter && (
						<div className="bg-[#0B0B0C]/85 px-3 py-2 backdrop-blur-sm">
							<p className="font-mono text-[10px] text-[#FF4D24] tabular-nums">
								{activeChapter.timeLabel}
							</p>
							<p className="text-xs text-[#F4F4F0]">{activeChapter.title}</p>
						</div>
					)}

					<div className="flex items-center gap-2 bg-[#0B0B0C]/90 px-2.5 py-2 backdrop-blur-sm">
						<button
							type="button"
							aria-label={nativePlaying ? 'Jeda video' : 'Putar video'}
							onClick={() => {
								if (elapsedSec >= totalSec) {
									setElapsedSec(0);
									setNativePlaying(true);
								} else {
									setNativePlaying((p) => !p);
								}
							}}
							className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center bg-[#FF4D24] text-[#0B0B0C]"
						>
							{nativePlaying ? (
								<RiPauseFill className="h-3.5 w-3.5" aria-hidden="true" />
							) : (
								<RiPlayFill className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
							)}
						</button>

						<button
							type="button"
							aria-label="Ulangi video"
							onClick={() => {
								setElapsedSec(0);
								setNativePlaying(true);
							}}
							className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#D4D4D8] hover:text-[#F4F4F0]"
						>
							<RiRestartLine className="h-3 w-3" aria-hidden="true" />
						</button>

						<label htmlFor={`scrubber-${block.id}`} className="sr-only">
							Durasi video
						</label>
						<input
							id={`scrubber-${block.id}`}
							type="range"
							min={0}
							max={totalSec}
							value={elapsedSec}
							onChange={(e) => setElapsedSec(Number(e.target.value))}
							className="h-1 flex-1 cursor-pointer accent-[#FF4D24]"
						/>

						<span className="shrink-0 font-mono text-[10px] text-[#F4F4F0] tabular-nums">
							{formatDurationSeconds(elapsedSec)} /{' '}
							{block.durationLabel ?? formatDurationSeconds(totalSec)}
						</span>
					</div>
				</div>
			</div>
		);
	};

	if (isPortrait) {
		return (
			<section
				id={block.id}
				data-block-type="video"
				data-orientation="portrait"
				aria-label={block.title}
				className="scroll-mt-24 border border-white/10 bg-[#0E0E11]"
			>
				<div className="grid grid-cols-1 items-stretch md:grid-cols-12">
					<div className="border-b border-white/10 bg-[#070709] p-5 sm:p-6 md:col-span-5 md:border-r md:border-b-0">
						{renderPlayerStage()}
					</div>

					<div className="flex flex-col justify-between gap-6 p-6 md:col-span-7 lg:p-8">
						<div className="space-y-4">
							<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
								<RiFilmLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
								<span className="text-[#FF4D24]">{parsed.providerLabel}</span>
								{block.durationLabel && (
									<>
										<span aria-hidden="true">·</span>
										<span className="tabular-nums">{block.durationLabel}</span>
									</>
								)}
							</div>

							<h3 className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
								{block.title}
							</h3>

							<p className="text-sm leading-relaxed text-[#D4D4D8]">{block.caption}</p>

							{block.chapters && block.chapters.length > 0 && (
								<div className="space-y-2 border-t border-white/10 pt-4">
									<p className="font-mono text-[11px] text-[#8E8E95]">Penanda Segmen Video</p>
									<div className="divide-y divide-white/10 border-y border-white/10">
										{block.chapters.map((ch, idx) => (
											<button
												key={ch.timeLabel}
												type="button"
												onClick={() => handleJumpChapter(idx)}
												className="flex w-full cursor-pointer items-baseline gap-3 py-2.5 text-left text-xs transition-colors hover:text-[#FF4D24]"
											>
												<span className="shrink-0 font-mono text-[#FF4D24] tabular-nums">
													{ch.timeLabel}
												</span>
												<span className="text-[#D4D4D8]">{ch.title}</span>
											</button>
										))}
									</div>
								</div>
							)}

							{block.transcript && (
								<div className="space-y-2">
									<button
										type="button"
										aria-expanded={transcriptOpen}
										onClick={() => setTranscriptOpen((prev) => !prev)}
										className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
									>
										<span>Ringkasan Transkrip</span>
										{transcriptOpen ? (
											<RiArrowUpSLine className="h-3.5 w-3.5" aria-hidden="true" />
										) : (
											<RiArrowDownSLine className="h-3.5 w-3.5" aria-hidden="true" />
										)}
									</button>
									{transcriptOpen && (
										<p className="border border-white/10 bg-[#0B0B0C] p-3.5 text-xs leading-relaxed text-[#D4D4D8]">
											{block.transcript}
										</p>
									)}
								</div>
							)}
						</div>

						<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
							<span className="font-mono text-[11px] text-[#8E8E95]">
								{block.credit ?? 'Dokumentasi Resmi Pemprov Sulteng'}
							</span>
							{parsed.watchUrl && (
								<a
									href={parsed.watchUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-white/15 px-3 font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>Buka Sumber Video</span>
									<RiExternalLinkLine className="h-3.5 w-3.5" aria-hidden="true" />
								</a>
							)}
						</div>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section
			id={block.id}
			data-block-type="video"
			data-orientation="landscape"
			aria-label={block.title}
			className="scroll-mt-24 border border-white/10 bg-[#0E0E11]"
		>
			<div className="border-b border-white/10 bg-[#070709] p-4 sm:p-5">{renderPlayerStage()}</div>

			<div className="space-y-4 p-5 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
						<RiFilmLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
						<span className="text-[#FF4D24]">{parsed.providerLabel}</span>
						{block.durationLabel && (
							<>
								<span aria-hidden="true">·</span>
								<span className="tabular-nums">{block.durationLabel}</span>
							</>
						)}
						{block.credit && (
							<>
								<span aria-hidden="true">·</span>
								<span>{block.credit}</span>
							</>
						)}
					</div>

					{parsed.watchUrl && (
						<a
							href={parsed.watchUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Tonton di Sumber</span>
							<RiExternalLinkLine className="h-3.5 w-3.5" aria-hidden="true" />
						</a>
					)}
				</div>

				<div className="space-y-2">
					<h3 className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
						{block.title}
					</h3>
					<p className="max-w-3xl text-sm leading-relaxed text-[#D4D4D8]">{block.caption}</p>
				</div>

				{block.chapters && block.chapters.length > 0 && (
					<div className="grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-3">
						{block.chapters.map((ch, idx) => (
							<button
								key={ch.timeLabel}
								type="button"
								onClick={() => handleJumpChapter(idx)}
								className="cursor-pointer border border-white/10 bg-[#0B0B0C] px-3.5 py-2.5 text-left transition-colors hover:border-[#FF4D24]"
							>
								<span className="block font-mono text-[11px] text-[#FF4D24] tabular-nums">
									{ch.timeLabel}
								</span>
								<span className="mt-0.5 block text-xs text-[#D4D4D8]">{ch.title}</span>
							</button>
						))}
					</div>
				)}

				{block.transcript && (
					<div className="border-t border-white/10 pt-3">
						<button
							type="button"
							aria-expanded={transcriptOpen}
							onClick={() => setTranscriptOpen((prev) => !prev)}
							className="inline-flex h-9 cursor-pointer items-center gap-1.5 text-xs font-medium text-[#8E8E95] transition-colors hover:text-[#F4F4F0]"
						>
							<span>Ringkasan Transkrip Video</span>
							{transcriptOpen ? (
								<RiArrowUpSLine className="h-3.5 w-3.5" aria-hidden="true" />
							) : (
								<RiArrowDownSLine className="h-3.5 w-3.5" aria-hidden="true" />
							)}
						</button>
						{transcriptOpen && (
							<p className="mt-2.5 border border-white/10 bg-[#0B0B0C] p-4 text-xs leading-relaxed text-[#D4D4D8]">
								{block.transcript}
							</p>
						)}
					</div>
				)}
			</div>
		</section>
	);
}
