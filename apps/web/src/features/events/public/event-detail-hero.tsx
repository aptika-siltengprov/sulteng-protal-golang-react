import {
	RiArrowLeftLine,
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckLine,
	RiDownloadLine,
	RiErrorWarningLine,
	RiGroupLine,
	RiMapPinLine,
	RiPrinterLine,
	RiShareLine,
	RiTimeLine
} from '@remixicon/react';
import { ResilientImage } from '@/components/portal';
import {
	derivePublicEventStatus,
	formatPublicEventDisplay,
	PUBLIC_ATTENDANCE_MODE_LABELS,
	truncateEventBreadcrumb,
	type EventCapacityStats
} from '../model.public';
import type { PortalEvent } from '../queries';

interface EventDetailHeroProps {
	event: PortalEvent;
	capacityStats: EventCapacityStats | null;
	copiedUrl: boolean;
	icsDownloaded: boolean;
	onNavigateHome: () => void;
	onNavigateEvents: () => void;
	onDownloadIcs: () => void;
	onCopyLink: () => void;
}

export function EventDetailHero({
	event,
	capacityStats,
	copiedUrl,
	icsDownloaded,
	onNavigateHome,
	onNavigateEvents,
	onDownloadIcs,
	onCopyLink
}: EventDetailHeroProps) {
	const display = formatPublicEventDisplay(event);
	const statusLabel = derivePublicEventStatus(event);
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode];
	const isCancelled = event.status === 'cancelled';
	const isFull = capacityStats?.isFull ?? false;
	const hasRegistrationUrl = Boolean(event.registrationUrl && event.registrationUrl.trim() !== '');
	const locationPrimary = event.venueName ?? event.regency ?? (event.onlineUrl ? 'Daring' : null);

	return (
		<>
			<div className="bg-portal-surface border-b border-white/10">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb acara"
						className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs"
					>
						<button
							type="button"
							onClick={onNavigateHome}
							className="hover:text-portal-fg cursor-pointer transition-colors"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={onNavigateEvents}
							className="hover:text-portal-fg cursor-pointer transition-colors"
						>
							Agenda &amp; Acara
						</button>
						<span aria-hidden="true">/</span>
						<span className="text-portal-accent" title={event.slug}>
							{truncateEventBreadcrumb(event.slug)}
						</span>
					</nav>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={onNavigateEvents}
							className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Semua Acara</span>
						</button>

						{!isCancelled && (
							<button
								type="button"
								onClick={onDownloadIcs}
								className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors"
							>
								{icsDownloaded ? (
									<>
										<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
										<span>.ICS Disimpan</span>
									</>
								) : (
									<>
										<RiCalendarLine className="h-3.5 w-3.5" aria-hidden="true" />
										<span>Simpan .ICS</span>
										<RiDownloadLine className="text-portal-subtle h-3 w-3" aria-hidden="true" />
									</>
								)}
							</button>
						)}

						<button
							type="button"
							onClick={onCopyLink}
							className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors"
						>
							{copiedUrl ? (
								<>
									<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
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
							className="text-portal-fg-secondary hover:text-portal-fg hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40 sm:inline-flex"
						>
							<RiPrinterLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Cetak</span>
						</button>
					</div>
				</div>
			</div>

			{isCancelled && (
				<div
					role="alert"
					data-testid="event-cancellation-banner"
					className="border-b border-red-500/40 bg-red-500/10"
				>
					<div className="mx-auto flex max-w-[1440px] items-start gap-3 px-6 py-4 text-sm text-red-200 lg:px-10">
						<RiErrorWarningLine
							className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
							aria-hidden="true"
						/>
						<div className="space-y-1">
							<p className="font-mono text-xs font-semibold text-red-300">
								Acara Ini Telah Dibatalkan
							</p>
							<p className="text-xs leading-relaxed text-red-100/90">
								{event.cancellationReason?.trim() ||
									'Pelaksanaan acara ini telah dibatalkan oleh penyelenggara resmi.'}
							</p>
						</div>
					</div>
				</div>
			)}

			<header className="bg-portal-bg border-b border-white/10">
				<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
					<div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
						<div className="space-y-5 lg:col-span-8">
							<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
								{event.category?.name && (
									<>
										<span className="text-portal-accent">{event.category.name}</span>
										<span aria-hidden="true">·</span>
									</>
								)}
								<span className="text-portal-fg-secondary">{modeLabel}</span>
								<span aria-hidden="true">·</span>
								<span
									className={
										isCancelled
											? 'border border-red-500/40 bg-red-500/10 px-1.5 py-0.5 text-red-300'
											: undefined
									}
								>
									{statusLabel}
								</span>
								{event.feeLabel && (
									<>
										<span aria-hidden="true">·</span>
										<span className="tabular-nums">{event.feeLabel}</span>
									</>
								)}
							</div>

							<h1 className="font-display text-portal-fg text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance]">
								{event.title}
							</h1>

							{event.summary && (
								<p className="text-portal-fg-muted max-w-3xl text-base leading-relaxed sm:text-lg">
									{event.summary}
								</p>
							)}
						</div>

						<div className="bg-portal-surface border border-white/15 p-6 lg:col-span-4">
							<div className="flex items-start gap-4 border-b border-white/10 pb-4">
								<div className="bg-portal-elevated flex w-16 shrink-0 flex-col items-center border border-white/15 py-2.5 font-mono">
									<span className="text-portal-fg text-2xl leading-none font-bold tabular-nums">
										{display.dayNumber}
									</span>
									<span className="text-portal-accent mt-1 text-[11px] font-semibold">
										{display.monthShort}
									</span>
									<span className="text-portal-muted text-[10px] tabular-nums">{display.year}</span>
								</div>
								<div className="space-y-1 text-xs">
									<p className="text-portal-fg font-mono tabular-nums">{display.dateRangeLabel}</p>
									{display.timeRangeLabel && (
										<p className="text-portal-fg-muted inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
											<RiTimeLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
											<span>{display.timeRangeLabel}</span>
										</p>
									)}
								</div>
							</div>

							<dl className="space-y-3 py-4 text-xs">
								{(locationPrimary || event.venueAddress || event.regency) && (
									<div className="flex items-start gap-2.5">
										<RiMapPinLine
											className="text-portal-accent mt-0.5 h-4 w-4 shrink-0"
											aria-hidden="true"
										/>
										<div>
											<dt className="sr-only">Lokasi</dt>
											{locationPrimary && (
												<dd className="text-portal-fg font-medium">{locationPrimary}</dd>
											)}
											{event.venueAddress && (
												<dd className="text-portal-muted mt-0.5 text-[11px]">
													{event.venueAddress}
												</dd>
											)}
											{event.regency && event.regency !== locationPrimary && (
												<dd className="text-portal-muted mt-0.5 text-[11px]">{event.regency}</dd>
											)}
										</div>
									</div>
								)}

								{capacityStats && event.capacity !== null && (
									<div className="flex items-start gap-2.5">
										<RiGroupLine
											className="text-portal-accent mt-0.5 h-4 w-4 shrink-0"
											aria-hidden="true"
										/>
										<div className="w-full">
											<dt className="sr-only">Kuota</dt>
											<dd className="text-portal-fg font-mono tabular-nums">
												Sisa {capacityStats.remaining} dari {event.capacity} kursi (
												{capacityStats.percentFilled}% terisi)
											</dd>
											<div className="mt-2 h-1.5 w-full bg-white/10">
												<div
													className="bg-portal-accent h-full transition-all"
													style={{ width: `${capacityStats.percentFilled}%` }}
												/>
											</div>
										</div>
									</div>
								)}
							</dl>

							{!isCancelled && !isFull && hasRegistrationUrl && (
								<a
									href={event.registrationUrl!}
									target="_blank"
									rel="noopener noreferrer"
									className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 w-full items-center justify-center gap-2 px-4 text-xs font-semibold transition-colors"
								>
									<span>Daftar Sekarang</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</a>
							)}
						</div>
					</div>

					{event.coverImageUrl && (
						<div className="bg-portal-elevated mt-10 aspect-[16/9] max-h-[520px] w-full overflow-hidden border border-white/10">
							<ResilientImage
								src={event.coverImageUrl}
								alt={event.imageAlt ?? event.title}
								title={event.title}
								priority
								className="h-full w-full"
							/>
						</div>
					)}
				</div>
			</header>
		</>
	);
}
