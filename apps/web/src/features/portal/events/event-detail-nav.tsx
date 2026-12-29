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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
				<div className="max-w-2xl space-y-6 border border-white/10 bg-[#0E0E11] p-8 sm:p-10">
					<p className="font-mono text-xs text-[#FF4D24]">404 · Acara Tidak Ditemukan</p>
					<h1
						id="event-not-found-title"
						className="font-display text-3xl leading-tight font-bold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
					>
						Agenda dengan tautan &ldquo;{slug}&rdquo; tidak tersedia.
					</h1>
					<p className="text-sm leading-relaxed text-[#8E8E95]">
						Acara mungkin telah berakhir, dipindahkan, atau tautan yang Anda buka tidak sesuai.
						Kembali ke kalender resmi daerah untuk melihat jadwal aktif terbaru.
					</p>
					<div className="flex flex-wrap items-center gap-3 pt-2">
						<button
							type="button"
							onClick={onNavigateEvents}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kembali ke Kalender Acara</span>
						</button>
						<button
							type="button"
							onClick={onNavigateHome}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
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
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
				{prevEvent ? (
					<button
						type="button"
						onClick={() => onOpenEvent(prevEvent.id)}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Acara Sebelumnya</span>
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							{prevEvent.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateEvents}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kalender Acara Daerah</span>
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							Lihat seluruh jadwal resmi daerah
						</span>
					</button>
				)}

				{nextEvent ? (
					<button
						type="button"
						onClick={() => onOpenEvent(nextEvent.id)}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<span>Acara Berikutnya</span>
							<RiArrowRightLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							{nextEvent.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateEvents}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<span>Kembali ke Kalender</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							Jelajahi semua agenda pelatihan &amp; forum publik
						</span>
					</button>
				)}
			</div>
		</nav>
	);
}
