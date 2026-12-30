import { RiArrowRightUpLine, RiCalendarLine, RiCheckLine } from '@remixicon/react';
import { ResilientImage } from '@/components/portal';
import {
	computePublicEventCapacityStats,
	derivePublicEventStatus,
	formatPublicEventDisplay,
	formatPublicEventLocation,
	PUBLIC_ATTENDANCE_MODE_LABELS
} from '../model.public';
import type { PortalEvent } from '../queries';

interface EventsSpotlightSectionProps {
	event: PortalEvent;
	isSaved: boolean;
	onSaveIcs: (event: PortalEvent) => void;
	onOpenEvent: (slug: string) => void;
}

export function EventsSpotlightSection({
	event,
	isSaved,
	onSaveIcs,
	onOpenEvent
}: EventsSpotlightSectionProps) {
	const stats = computePublicEventCapacityStats(event.capacity, event.registeredCount);
	const display = formatPublicEventDisplay(event);
	const statusLabel = derivePublicEventStatus(event);
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode];
	const locationLabel = formatPublicEventLocation(event) ?? '—';
	const isCancelled = event.status === 'cancelled';

	return (
		<section
			aria-labelledby="spotlight-event-heading"
			data-testid="events-spotlight"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="bg-portal-elevated relative min-h-[260px] overflow-hidden border-b border-white/10 lg:col-span-5 lg:border-r lg:border-b-0">
						<ResilientImage
							src={event.coverImageUrl ?? ''}
							alt={event.imageAlt?.trim() || event.title}
							title={event.title}
							priority
							className="h-full w-full"
						/>
						<div
							aria-hidden="true"
							className="from-portal-bg/85 via-portal-bg/20 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
						/>
						<div className="bg-portal-bg/90 absolute bottom-5 left-5 flex items-center gap-3 border border-white/20 px-3.5 py-2 font-mono backdrop-blur-sm">
							<span className="text-portal-fg text-2xl leading-none font-bold tabular-nums">
								{display.dayNumber}
							</span>
							<div className="text-[11px] leading-tight">
								<span className="text-portal-accent block font-semibold">{display.monthShort}</span>
								<span className="text-portal-fg-secondary tabular-nums">{display.year}</span>
							</div>
						</div>
					</div>

					<div className="flex flex-col justify-between gap-6 p-6 lg:col-span-7 lg:p-10">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">
								Agenda Sorotan
								{event.category?.name ? ` · ${event.category.name}` : ''} · {statusLabel}
							</p>
							<h2
								id="spotlight-event-heading"
								className="font-display text-portal-fg text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.025em] [text-wrap:balance]"
							>
								{event.title}
							</h2>
							{event.summary && (
								<p className="text-portal-fg-muted max-w-2xl text-sm leading-relaxed">
									{event.summary}
								</p>
							)}
						</div>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-portal-muted font-mono text-[11px]">Jadwal</dt>
								<dd className="text-portal-fg mt-1 font-mono tabular-nums">
									{display.dateRangeLabel}
								</dd>
								{display.timeRangeLabel && (
									<dd className="text-portal-fg-muted font-mono text-[11px] tabular-nums">
										{display.timeRangeLabel}
									</dd>
								)}
							</div>
							<div>
								<dt className="text-portal-muted font-mono text-[11px]">Lokasi</dt>
								<dd className="text-portal-fg mt-1">{locationLabel}</dd>
								<dd className="text-portal-fg-muted text-[11px]">{modeLabel}</dd>
							</div>
							<div>
								<dt className="text-portal-muted font-mono text-[11px]">
									{stats ? 'Ketersediaan Kursi' : 'Biaya'}
								</dt>
								{stats && event.capacity !== null && (
									<dd className="text-portal-fg mt-1 font-mono tabular-nums">
										Sisa {stats.remaining} / {event.capacity}
									</dd>
								)}
								{event.feeLabel && (
									<dd className="text-portal-accent mt-1 font-mono text-[11px]">
										{event.feeLabel}
									</dd>
								)}
							</div>
						</dl>

						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onClick={() => onOpenEvent(event.slug)}
								className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-5 text-xs font-semibold whitespace-nowrap transition-colors"
							>
								<span>Buka Detail &amp; Daftar</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>

							{!isCancelled && (
								<button
									type="button"
									onClick={() => onSaveIcs(event)}
									className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
								>
									{isSaved ? (
										<>
											<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
											<span>Kalender Disimpan</span>
										</>
									) : (
										<>
											<RiCalendarLine
												className="text-portal-muted h-3.5 w-3.5"
												aria-hidden="true"
											/>
											<span>Simpan .ICS</span>
										</>
									)}
								</button>
							)}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
