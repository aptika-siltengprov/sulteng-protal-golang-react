import {
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckLine,
	RiDownloadLine,
	RiMapPinLine,
	RiTimeLine
} from '@remixicon/react';
import { useState } from 'react';
import type { ArticleEventBlock } from '../model.article-blocks';
import { computeEventCapacityStats, downloadEventIcs, resolveEventsByIds } from '../model.events';
import type { PortalEvent } from '../model.events-data';
import { ResilientImage } from '../resilient-image';

interface ArticleEventBlockViewProps {
	block: ArticleEventBlock;
	onOpenEvent?: (eventId: string) => void;
	onNavigateEventsIndex?: () => void;
}

export function ArticleEventBlockView({
	block,
	onOpenEvent,
	onNavigateEventsIndex
}: ArticleEventBlockViewProps) {
	const [savedIcsId, setSavedIcsId] = useState<string | null>(null);
	const events = resolveEventsByIds(block.eventIds);

	if (events.length === 0) {
		return null;
	}

	const handleSaveCalendar = (event: PortalEvent) => {
		downloadEventIcs(event);
		setSavedIcsId(event.id);
		window.setTimeout(() => {
			setSavedIcsId((curr) => (curr === event.id ? null : curr));
		}, 2400);
	};

	const isFeatured = block.layout !== 'compact';

	return (
		<section
			id={block.id}
			data-block-type="event"
			aria-label={block.title ?? 'Blok Agenda & Acara Daerah'}
			className="scroll-mt-24 border border-white/10 bg-[#0E0E11]"
		>
			<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-end sm:px-6">
				<div className="space-y-1">
					<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
						Blok Agenda &amp; Acara · {events.length} Jadwal Terkait
					</p>
					{block.title && (
						<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
							{block.title}
						</h3>
					)}
					{block.subtitle && <p className="text-xs text-[#8E8E95]">{block.subtitle}</p>}
				</div>

				{onNavigateEventsIndex && (
					<button
						type="button"
						onClick={onNavigateEventsIndex}
						className="inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3.5 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<span>Semua Acara</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				)}
			</div>

			<div className="divide-y divide-white/10">
				{events.map((event) => {
					const stats = computeEventCapacityStats(event.capacity, event.registeredCount);
					const isSaved = savedIcsId === event.id;

					return (
						<div
							key={event.id}
							className="grid grid-cols-1 gap-5 bg-[#0B0B0C] p-5 transition-colors hover:bg-[#101014] sm:p-6 md:grid-cols-12"
						>
							<div
								className={`flex gap-4 ${
									isFeatured ? 'md:col-span-4 md:flex-col' : 'md:col-span-2 md:flex-col'
								}`}
							>
								{isFeatured ? (
									<div className="relative aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#131316]">
										<ResilientImage
											src={event.image}
											alt={event.imageAlt}
											title={event.title}
											priority
											className="h-full w-full"
										/>
										<div
											aria-hidden="true"
											className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/85 via-[#0B0B0C]/20 to-transparent"
										/>
										<div className="absolute bottom-3 left-3 flex items-center gap-2.5 border border-white/20 bg-[#0B0B0C]/90 px-3 py-1.5 font-mono backdrop-blur-sm">
											<span className="text-lg leading-none font-bold text-[#F4F4F0] tabular-nums">
												{event.dayNumber}
											</span>
											<div className="text-[10px] leading-tight">
												<span className="block font-semibold text-[#FF4D24]">
													{event.monthShort}
												</span>
												<span className="text-[#D4D4D8] tabular-nums">{event.year}</span>
											</div>
										</div>
									</div>
								) : (
									<div className="flex items-start gap-3 md:flex-col">
										<div className="flex w-16 shrink-0 flex-col items-center border border-white/15 bg-[#131316] py-3 font-mono md:w-full">
											<span className="text-2xl leading-none font-bold text-[#F4F4F0] tabular-nums">
												{event.dayNumber}
											</span>
											<span className="mt-1 text-[11px] font-semibold text-[#FF4D24]">
												{event.monthShort}
											</span>
											<span className="text-[10px] text-[#8E8E95] tabular-nums">{event.year}</span>
										</div>

										<div className="space-y-1 md:hidden">
											<p className="font-mono text-[11px] text-[#FF4D24]">{event.category}</p>
											<p className="font-mono text-[11px] text-[#8E8E95]">
												{event.format} · {event.status}
											</p>
										</div>
									</div>
								)}
							</div>

							<div
								className={`flex min-w-0 flex-col justify-between gap-4 ${
									isFeatured ? 'md:col-span-8' : 'md:col-span-10'
								}`}
							>
								<div className="space-y-2.5">
									<div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8E8E95]">
										<span className="text-[#FF4D24]">{event.category}</span>
										<span aria-hidden="true">·</span>
										<span className="text-[#D4D4D8]">{event.format}</span>
										<span aria-hidden="true">·</span>
										<span>{event.status}</span>
										<span aria-hidden="true">·</span>
										<span className="tabular-nums">{event.feeLabel}</span>
									</div>

									<h4 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
										{event.title}
									</h4>

									<p className="text-xs leading-relaxed text-[#A1A1AA]">{event.summary}</p>

									<dl className="grid grid-cols-1 gap-2 border-y border-white/10 py-3 text-xs sm:grid-cols-2">
										<div className="flex items-start gap-2 text-[#D4D4D8]">
											<RiTimeLine
												className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
												aria-hidden="true"
											/>
											<div>
												<dt className="sr-only">Waktu</dt>
												<dd className="font-mono text-[11px] tabular-nums">
													{event.dateRangeLabel} · {event.timeRangeLabel}
												</dd>
											</div>
										</div>

										<div className="flex items-start gap-2 text-[#D4D4D8]">
											<RiMapPinLine
												className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
												aria-hidden="true"
											/>
											<div>
												<dt className="sr-only">Lokasi</dt>
												<dd className="text-[11px] leading-snug">{event.locationName}</dd>
											</div>
										</div>
									</dl>
								</div>

								<div className="flex flex-wrap items-center justify-between gap-3">
									<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
										{event.organizer} · Sisa {stats.remaining} dari {event.capacity} kursi
									</p>

									<div className="flex flex-wrap items-center gap-2">
										<button
											type="button"
											onClick={() => handleSaveCalendar(event)}
											aria-label={`Simpan jadwal ${event.title} ke kalender (.ics)`}
											className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
										>
											{isSaved ? (
												<>
													<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
													<span>Kalender Disimpan</span>
												</>
											) : (
												<>
													<RiCalendarLine
														className="h-3.5 w-3.5 text-[#8E8E95]"
														aria-hidden="true"
													/>
													<span>Simpan .ICS</span>
													<RiDownloadLine className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
												</>
											)}
										</button>

										{onOpenEvent && (
											<button
												type="button"
												onClick={() => onOpenEvent(event.id)}
												className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-3.5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
											>
												<span>Buka Halaman Acara</span>
												<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
											</button>
										)}
									</div>
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
}
