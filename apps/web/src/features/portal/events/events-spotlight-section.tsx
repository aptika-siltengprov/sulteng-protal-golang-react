import { RiArrowRightUpLine, RiCalendarLine, RiCheckLine } from '@remixicon/react';
import { computeEventCapacityStats } from '../model.events';
import type { PortalEvent } from '../model.events-data';
import { ResilientImage } from '../resilient-image';

interface EventsSpotlightSectionProps {
	event: PortalEvent;
	isSaved: boolean;
	onSaveIcs: (event: PortalEvent) => void;
	onOpenEvent: (eventId: string) => void;
}

export function EventsSpotlightSection({
	event,
	isSaved,
	onSaveIcs,
	onOpenEvent
}: EventsSpotlightSectionProps) {
	const stats = computeEventCapacityStats(event.capacity, event.registeredCount);

	return (
		<section
			aria-labelledby="spotlight-event-heading"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="relative min-h-[260px] overflow-hidden border-b border-white/10 bg-[#131316] lg:col-span-5 lg:border-r lg:border-b-0">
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
						<div className="absolute bottom-5 left-5 flex items-center gap-3 border border-white/20 bg-[#0B0B0C]/90 px-3.5 py-2 font-mono backdrop-blur-sm">
							<span className="text-2xl leading-none font-bold text-[#F4F4F0] tabular-nums">
								{event.dayNumber}
							</span>
							<div className="text-[11px] leading-tight">
								<span className="block font-semibold text-[#FF4D24]">{event.monthShort}</span>
								<span className="text-[#D4D4D8] tabular-nums">{event.year}</span>
							</div>
						</div>
					</div>

					<div className="flex flex-col justify-between gap-6 p-6 lg:col-span-7 lg:p-10">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">
								Agenda Sorotan · {event.code} · {event.category}
							</p>
							<h2
								id="spotlight-event-heading"
								className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0]"
							>
								{event.title}
							</h2>
							<p className="max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">{event.summary}</p>
						</div>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="font-mono text-[11px] text-[#8E8E95]">Jadwal</dt>
								<dd className="mt-1 font-mono text-[#F4F4F0] tabular-nums">
									{event.dateRangeLabel}
								</dd>
								<dd className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
									{event.timeRangeLabel}
								</dd>
							</div>
							<div>
								<dt className="font-mono text-[11px] text-[#8E8E95]">Lokasi</dt>
								<dd className="mt-1 text-[#F4F4F0]">{event.locationName}</dd>
								<dd className="text-[11px] text-[#A1A1AA]">{event.format}</dd>
							</div>
							<div>
								<dt className="font-mono text-[11px] text-[#8E8E95]">Ketersediaan Kursi</dt>
								<dd className="mt-1 font-mono text-[#F4F4F0] tabular-nums">
									Sisa {stats.remaining} / {event.capacity}
								</dd>
								<dd className="font-mono text-[11px] text-[#FF4D24]">{event.feeLabel}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onClick={() => onOpenEvent(event.id)}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#F4F4F0] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
							>
								<span>Buka Detail &amp; Daftar</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>

							<button
								type="button"
								onClick={() => onSaveIcs(event)}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
							>
								{isSaved ? (
									<>
										<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
										<span>Kalender Disimpan</span>
									</>
								) : (
									<>
										<RiCalendarLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
										<span>Simpan .ICS</span>
									</>
								)}
							</button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
