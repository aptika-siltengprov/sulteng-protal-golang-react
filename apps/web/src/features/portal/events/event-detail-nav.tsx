import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightUpLine } from '@remixicon/react';
import type { PortalEvent } from '../model.events-data';

interface EventNotFoundProps {
	slug: string;
	onNavigateEvents: () => void;
	onNavigateHome: () => void;
}

export function EventNotFound({ slug, onNavigateEvents, onNavigateHome }: EventNotFoundProps) {
	return (
		<section
			aria-labelledby="event-not-found-title"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
				<div className="bg-portal-surface max-w-2xl space-y-6 border border-white/10 p-8 sm:p-10">
					<p className="text-portal-accent font-mono text-xs">404 · Acara Tidak Ditemukan</p>
					<h1
						id="event-not-found-title"
						className="font-display text-portal-fg text-3xl leading-tight font-bold tracking-[-0.03em] sm:text-4xl"
					>
						Agenda dengan tautan &ldquo;{slug}&rdquo; tidak tersedia.
					</h1>
					<p className="text-portal-muted text-sm leading-relaxed">
						Acara mungkin telah berakhir, dipindahkan, atau tautan yang Anda buka tidak sesuai.
						Kembali ke kalender resmi daerah untuk melihat jadwal aktif terbaru.
					</p>
					<div className="flex flex-wrap items-center gap-3 pt-2">
						<button
							type="button"
							onClick={onNavigateEvents}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kembali ke Kalender Acara</span>
						</button>
						<button
							type="button"
							onClick={onNavigateHome}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							Ke Beranda
						</button>
					</div>
				</div>
			</div>
		</section>
	);
}

interface EventDetailNavProps {
	prevEvent: PortalEvent | null;
	nextEvent: PortalEvent | null;
	onOpenEvent: (eventId: string) => void;
	onNavigateEvents: () => void;
}

export function EventDetailNav({
	prevEvent,
	nextEvent,
	onOpenEvent,
	onNavigateEvents
}: EventDetailNavProps) {
	return (
		<nav
			aria-label="Navigasi acara sebelumnya dan berikutnya"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
				{prevEvent ? (
					<button
						type="button"
						onClick={() => onOpenEvent(prevEvent.id)}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Acara Sebelumnya</span>
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							{prevEvent.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateEvents}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kalender Acara Daerah</span>
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							Lihat seluruh jadwal resmi daerah
						</span>
					</button>
				)}

				{nextEvent ? (
					<button
						type="button"
						onClick={() => onOpenEvent(nextEvent.id)}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors md:items-end md:text-right lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<span>Acara Berikutnya</span>
							<RiArrowRightLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							{nextEvent.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateEvents}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors md:items-end md:text-right lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<span>Kembali ke Kalender</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							Jelajahi semua agenda pelatihan &amp; forum publik
						</span>
					</button>
				)}
			</div>
		</nav>
	);
}
