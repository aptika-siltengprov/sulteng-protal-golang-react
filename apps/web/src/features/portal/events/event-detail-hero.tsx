import {
	RiArrowLeftLine,
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckLine,
	RiDownloadLine,
	RiGroupLine,
	RiMapPinLine,
	RiPrinterLine,
	RiShareLine,
	RiTimeLine
} from '@remixicon/react';
import type { PortalEvent } from '../model.events-data';
import { ResilientImage } from '../resilient-image';

interface EventDetailHeroProps {
	event: PortalEvent;
	remaining: number;
	percentFilled: number;
	copiedUrl: boolean;
	icsDownloaded: boolean;
	onNavigateHome: () => void;
	onNavigateEvents: () => void;
	onDownloadIcs: () => void;
	onCopyLink: () => void;
}

export function EventDetailHero({
	event,
	remaining,
	percentFilled,
	copiedUrl,
	icsDownloaded,
	onNavigateHome,
	onNavigateEvents,
	onDownloadIcs,
	onCopyLink
}: EventDetailHeroProps) {
	return (
		<>
			<div className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb acara"
						className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]"
					>
						<button
							type="button"
							onClick={onNavigateHome}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={onNavigateEvents}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Agenda &amp; Acara
						</button>
						<span aria-hidden="true">/</span>
						<span className="text-[#FF4D24]">{event.code}</span>
					</nav>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={onNavigateEvents}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Semua Acara</span>
						</button>

						<button
							type="button"
							onClick={onDownloadIcs}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{icsDownloaded ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>.ICS Disimpan</span>
								</>
							) : (
								<>
									<RiCalendarLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Simpan .ICS</span>
									<RiDownloadLine className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
								</>
							)}
						</button>

						<button
							type="button"
							onClick={onCopyLink}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{copiedUrl ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>Tautan Disalin</span>
								</>
							) : (
								<>
									<RiShareLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Salin Tautan</span>
								</>
							)}
						</button>

						<button
							type="button"
							onClick={() => window.print()}
							className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0] sm:inline-flex"
						>
							<RiPrinterLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Cetak</span>
						</button>
					</div>
				</div>
			</div>

			<header className="border-b border-white/10 bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
					<div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
						<div className="space-y-5 lg:col-span-8">
							<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
								<span className="text-[#FF4D24]">{event.category}</span>
								<span aria-hidden="true">·</span>
								<span className="text-[#D4D4D8]">{event.format}</span>
								<span aria-hidden="true">·</span>
								<span>{event.status}</span>
								<span aria-hidden="true">·</span>
								<span className="tabular-nums">{event.feeLabel}</span>
							</div>

							<h1 className="font-display text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]">
								{event.title}
							</h1>

							<p className="max-w-3xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
								{event.summary}
							</p>
						</div>

						<div className="border border-white/15 bg-[#0E0E11] p-6 lg:col-span-4">
							<div className="flex items-start gap-4 border-b border-white/10 pb-4">
								<div className="flex w-16 shrink-0 flex-col items-center border border-white/15 bg-[#131316] py-2.5 font-mono">
									<span className="text-2xl leading-none font-bold text-[#F4F4F0] tabular-nums">
										{event.dayNumber}
									</span>
									<span className="mt-1 text-[11px] font-semibold text-[#FF4D24]">
										{event.monthShort}
									</span>
									<span className="text-[10px] text-[#8E8E95] tabular-nums">{event.year}</span>
								</div>
								<div className="space-y-1 text-xs">
									<p className="font-mono text-[#F4F4F0] tabular-nums">{event.dateRangeLabel}</p>
									<p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] tabular-nums">
										<RiTimeLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
										<span>{event.timeRangeLabel}</span>
									</p>
								</div>
							</div>

							<dl className="space-y-3 py-4 text-xs">
								<div className="flex items-start gap-2.5">
									<RiMapPinLine
										className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
									<div>
										<dt className="sr-only">Lokasi</dt>
										<dd className="font-medium text-[#F4F4F0]">{event.locationName}</dd>
										<dd className="mt-0.5 text-[11px] text-[#8E8E95]">{event.address}</dd>
									</div>
								</div>
								<div className="flex items-start gap-2.5">
									<RiGroupLine
										className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
									<div className="w-full">
										<dt className="sr-only">Kuota</dt>
										<dd className="font-mono text-[#F4F4F0] tabular-nums">
											Sisa {remaining} dari {event.capacity} kursi ({percentFilled}% terisi)
										</dd>
										<div className="mt-2 h-1.5 w-full bg-white/10">
											<div
												className="h-full bg-[#FF4D24] transition-all"
												style={{ width: `${percentFilled}%` }}
											/>
										</div>
									</div>
								</div>
							</dl>

							<a
								href="#form-pendaftaran"
								className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<span>Daftar Sekarang (Gratis)</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						</div>
					</div>

					<div className="mt-10 aspect-[16/9] max-h-[520px] w-full overflow-hidden border border-white/10 bg-[#131316]">
						<ResilientImage
							src={event.image}
							alt={event.imageAlt}
							title={event.title}
							priority
							className="h-full w-full"
						/>
					</div>
				</div>
			</header>
		</>
	);
}
