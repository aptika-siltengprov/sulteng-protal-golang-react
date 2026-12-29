import { RiArrowRightUpLine, RiMapPinLine, RiTimeLine } from '@remixicon/react';
import { computeEventCapacityStats } from '../model.events';
import type { PortalEvent } from '../model.events-data';
import type { PortalRoute } from '../model.types';
import { Reveal } from '../reveal';

interface PortalEventsHomeBlockProps {
	events: readonly PortalEvent[];
	onNavigate: (route: PortalRoute) => void;
	onOpenEvent: (eventId: string) => void;
}

export function PortalEventsHomeBlock({
	events,
	onNavigate,
	onOpenEvent
}: PortalEventsHomeBlockProps) {
	const upcoming = events.slice(0, 4);

	return (
		<section
			aria-labelledby="home-events-heading"
			data-testid="home-events-block"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
					<div className="max-w-xl space-y-2.5">
						<p className="font-mono text-xs text-[#FF4D24]">
							05. Agenda &amp; Acara Daerah · Kalender Resmi
						</p>
						<h2
							id="home-events-heading"
							className="font-display text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Pelatihan gratis, uji publik, klinik izin &amp; pameran warga.
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigate('/acara')}
						className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
					>
						<span>Lihat Semua {events.length} Acara Daerah</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
					{upcoming.map((event, idx) => {
						const cap = computeEventCapacityStats(event.capacity, event.registeredCount);
						return (
							<Reveal
								key={event.id}
								delayMs={idx * 40}
								className="flex flex-col justify-between gap-5 bg-[#0B0B0C] p-6 transition-colors hover:bg-[#111115]"
							>
								<div className="space-y-4">
									<div className="flex items-start justify-between gap-3">
										<div className="flex w-14 shrink-0 flex-col items-center border border-white/15 bg-[#131316] py-2 font-mono">
											<span className="text-lg leading-none font-bold text-[#F4F4F0] tabular-nums">
												{event.dayNumber}
											</span>
											<span className="mt-1 text-[10px] font-semibold text-[#FF4D24]">
												{event.monthShort}
											</span>
										</div>

										<div className="text-right font-mono text-[11px] text-[#8E8E95]">
											<p className="text-[#D4D4D8]">{event.format}</p>
											<p className="tabular-nums">{event.feeLabel}</p>
										</div>
									</div>

									<div className="space-y-2">
										<p className="font-mono text-[11px] text-[#FF4D24]">{event.category}</p>
										<h3 className="font-display text-base leading-snug font-bold tracking-[-0.015em] text-[#F4F4F0]">
											{event.title}
										</h3>
									</div>

									<div className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#8E8E95]">
										<p className="flex items-start gap-1.5 font-mono text-[11px] tabular-nums">
											<RiTimeLine
												className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#71717A]"
												aria-hidden="true"
											/>
											<span>{event.timeRangeLabel}</span>
										</p>
										<p className="flex items-start gap-1.5 text-[11px]">
											<RiMapPinLine
												className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#71717A]"
												aria-hidden="true"
											/>
											<span>{event.locationName}</span>
										</p>
									</div>
								</div>

								<div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
									<span className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
										Sisa {cap.remaining} kursi
									</span>
									<button
										type="button"
										onClick={() => onOpenEvent(event.id)}
										className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
									>
										<span>Detail &amp; Daftar</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</div>
							</Reveal>
						);
					})}
				</div>
			</div>
		</section>
	);
}
