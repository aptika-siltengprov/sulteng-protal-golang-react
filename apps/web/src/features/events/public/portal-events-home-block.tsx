import { RiArrowRightUpLine, RiMapPinLine, RiTimeLine } from '@remixicon/react';
import type { PortalRoute } from '@/components/portal';
import { Reveal } from '@/components/portal';
import {
	computePublicEventCapacityStats,
	derivePublicEventStatus,
	formatPublicEventDisplay,
	formatPublicEventLocation,
	PUBLIC_ATTENDANCE_MODE_LABELS
} from '../model.public';
import type { PortalEvent } from '../queries';

interface PortalEventsHomeBlockProps {
	events: readonly PortalEvent[];
	totalItems: number;
	isError: boolean;
	isLoading?: boolean;
	onRetry?: () => void;
	onNavigate: (route: PortalRoute) => void;
	onOpenEvent: (slug: string) => void;
}

function HomeEventCard({
	event,
	index,
	onOpenEvent
}: {
	event: PortalEvent;
	index: number;
	onOpenEvent: (slug: string) => void;
}) {
	const cap = computePublicEventCapacityStats(event.capacity, event.registeredCount);
	const display = formatPublicEventDisplay(event);
	const statusLabel = derivePublicEventStatus(event);
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode];
	const locationLabel = formatPublicEventLocation(event) ?? '—';
	const isCancelled = event.status === 'cancelled';

	return (
		<Reveal
			delayMs={index * 40}
			className="bg-portal-bg hover:bg-portal-surface-hover flex flex-col justify-between gap-5 p-6 transition-colors"
		>
			<div className="space-y-4">
				<div className="flex items-start justify-between gap-3">
					<div className="bg-portal-elevated flex w-14 shrink-0 flex-col items-center border border-white/15 py-2 font-mono">
						<span className="text-portal-fg text-lg leading-none font-bold tabular-nums">
							{display.dayNumber}
						</span>
						<span className="text-portal-accent mt-1 text-[10px] font-semibold">
							{display.monthShort}
						</span>
					</div>

					<div className="text-portal-muted text-right font-mono text-[11px]">
						<p className="text-portal-fg-secondary">{modeLabel}</p>
						{isCancelled ? (
							<p className="text-portal-danger">{statusLabel}</p>
						) : (
							event.feeLabel && <p className="tabular-nums">{event.feeLabel}</p>
						)}
					</div>
				</div>

				<div className="space-y-2">
					{event.category?.name && (
						<p className="text-portal-accent font-mono text-[11px]">{event.category.name}</p>
					)}
					<h3 className="font-display text-portal-fg text-base leading-snug font-bold tracking-[-0.015em]">
						{event.title}
					</h3>
				</div>

				<div className="text-portal-muted space-y-1.5 border-t border-white/10 pt-3 text-xs">
					{display.timeRangeLabel && (
						<p className="flex items-start gap-1.5 font-mono text-[11px] tabular-nums">
							<RiTimeLine
								className="text-portal-subtle mt-0.5 h-3.5 w-3.5 shrink-0"
								aria-hidden="true"
							/>
							<span>{display.timeRangeLabel}</span>
						</p>
					)}
					<p className="flex items-start gap-1.5 text-[11px]">
						<RiMapPinLine
							className="text-portal-subtle mt-0.5 h-3.5 w-3.5 shrink-0"
							aria-hidden="true"
						/>
						<span>{locationLabel}</span>
					</p>
				</div>
			</div>

			<div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
				<span
					className={`font-mono text-[11px] tabular-nums ${
						isCancelled ? 'text-portal-danger' : 'text-portal-muted'
					}`}
				>
					{isCancelled
						? statusLabel
						: cap
							? `${statusLabel} · Sisa ${cap.remaining} kursi`
							: statusLabel}
				</span>
				<button
					type="button"
					onClick={() => onOpenEvent(event.slug)}
					className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<span>{isCancelled ? 'Lihat Detail' : 'Detail & Daftar'}</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

export function PortalEventsHomeBlock({
	events,
	totalItems,
	isError,
	isLoading = false,
	onRetry,
	onNavigate,
	onOpenEvent
}: PortalEventsHomeBlockProps) {
	const upcoming = events.slice(0, 4);

	return (
		<section
			aria-labelledby="home-events-heading"
			data-testid="home-events-block"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
					<div className="max-w-xl space-y-2.5">
						<p className="text-portal-accent font-mono text-xs">
							05. Agenda &amp; Acara Daerah · Kalender Resmi
						</p>
						<h2
							id="home-events-heading"
							className="font-display text-portal-fg text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							Pelatihan gratis, uji publik, klinik izin &amp; pameran warga.
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigate('/acara')}
						className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>
							{totalItems > 0 ? `Lihat Semua ${totalItems} Acara Daerah` : 'Buka Kalender Acara'}
						</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				{isError ? (
					<div data-testid="home-events-error" className="px-6 py-14 text-center lg:px-10">
						<p className="font-display text-portal-fg text-base font-bold">
							Gagal memuat agenda daerah.
						</p>
						<p className="text-portal-muted mt-1.5 text-sm">
							Layanan kalender acara sedang mengalami gangguan. Silakan coba lagi nanti.
						</p>
						{onRetry && (
							<button
								type="button"
								onClick={onRetry}
								className="bg-portal-fg text-portal-bg hover:bg-portal-accent mt-4 inline-flex h-9 cursor-pointer items-center px-4 text-xs font-semibold transition-colors"
							>
								<span>Coba Lagi</span>
							</button>
						)}
					</div>
				) : isLoading ? (
					<div className="px-6 py-14 text-center lg:px-10">
						<p className="text-portal-muted font-mono text-xs">Memuat agenda mendatang...</p>
					</div>
				) : upcoming.length === 0 ? (
					<div data-testid="home-events-empty" className="px-6 py-14 text-center lg:px-10">
						<p className="font-display text-portal-fg text-base font-bold">
							Belum ada agenda mendatang.
						</p>
						<p className="text-portal-muted mt-1.5 text-sm">
							Jadwal pelatihan, forum publik, dan acara resmi berikutnya akan ditampilkan di sini.
						</p>
					</div>
				) : (
					<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
						{upcoming.map((event, idx) => (
							<HomeEventCard key={event.id} event={event} index={idx} onOpenEvent={onOpenEvent} />
						))}
					</div>
				)}
			</div>
		</section>
	);
}
