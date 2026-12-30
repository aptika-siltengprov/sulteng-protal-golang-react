import { RiArrowRightUpLine, RiErrorWarningLine, RiInformationLine } from '@remixicon/react';
import {
	derivePublicEventPresentation,
	formatPublicEventDisplay,
	PUBLIC_ATTENDANCE_MODE_LABELS,
	type EventCapacityStats
} from '../model.public';
import type { PortalEvent } from '../queries';

interface EventRegistrationAsideProps {
	event: PortalEvent;
	capacityStats: EventCapacityStats | null;
	relatedEvents: PortalEvent[];
	onOpenArticle: (slug: string) => void;
	onOpenEvent: (slug: string) => void;
}

function RelatedEventItem({
	item,
	onOpenEvent
}: {
	item: PortalEvent;
	onOpenEvent: (slug: string) => void;
}) {
	const display = formatPublicEventDisplay(item);
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[item.attendanceMode];

	return (
		<button
			type="button"
			onClick={() => onOpenEvent(item.slug)}
			className="group hover:text-portal-accent flex w-full cursor-pointer items-start justify-between gap-3 py-3.5 text-left transition-colors"
		>
			<div className="space-y-1">
				<p className="text-portal-muted font-mono text-[11px]">
					<span className="text-portal-accent">
						{display.dayNumber} {display.monthShort}
					</span>{' '}
					· {modeLabel}
				</p>
				<p className="font-display text-portal-fg group-hover:text-portal-accent text-sm leading-snug font-semibold">
					{item.title}
				</p>
			</div>
			<RiArrowRightUpLine
				className="text-portal-subtle group-hover:text-portal-accent mt-1 h-4 w-4 shrink-0"
				aria-hidden="true"
			/>
		</button>
	);
}

export function EventRegistrationAside({
	event,
	capacityStats,
	relatedEvents,
	onOpenArticle,
	onOpenEvent
}: EventRegistrationAsideProps) {
	const { isCancelled, isPast, hasRegistrationUrl } = derivePublicEventPresentation(event);
	const isFull = capacityStats?.isFull ?? false;

	return (
		<aside
			id="form-pendaftaran"
			aria-label="Pendaftaran peserta acara"
			className="bg-portal-surface scroll-mt-20 lg:col-span-5"
		>
			<div className="divide-y divide-white/10">
				<div className="space-y-5 p-6 lg:p-10">
					<div className="space-y-1.5">
						<p className="text-portal-accent font-mono text-xs">Pendaftaran Kehadiran</p>
						<h2 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]">
							{isCancelled || isPast ? 'Pendaftaran ditutup' : 'Status keikutsertaan'}
						</h2>
					</div>

					{isCancelled ? (
						<div className="border-portal-danger/40 bg-portal-danger/10 text-portal-danger border p-4 text-xs">
							<div className="text-portal-danger flex items-center gap-2 font-mono font-semibold">
								<RiErrorWarningLine className="h-4 w-4 shrink-0" aria-hidden="true" />
								<span>Acara Dibatalkan</span>
							</div>
							<p className="text-portal-danger/90 mt-2 leading-relaxed">
								{event.cancellationReason?.trim() ||
									'Pendaftaran tidak tersedia karena acara ini telah dibatalkan.'}
							</p>
						</div>
					) : isPast ? (
						<div
							role="status"
							className="bg-portal-bg text-portal-fg-secondary border border-white/15 p-4 text-xs"
						>
							<p className="text-portal-fg font-mono text-sm font-semibold">Acara Telah Selesai</p>
							<p className="text-portal-muted mt-1.5 leading-relaxed">
								Pelaksanaan acara ini telah berakhir. Pantau agenda terbaru dari Pemerintah Provinsi
								Sulawesi Tengah.
							</p>
						</div>
					) : isFull ? (
						<div
							role="status"
							className="bg-portal-bg text-portal-fg-secondary border border-white/15 p-4 text-xs"
						>
							<p className="text-portal-fg font-mono text-sm font-semibold">Kuota Penuh</p>
							<p className="text-portal-muted mt-1.5 leading-relaxed">
								Seluruh kursi peserta untuk acara ini telah terisi. Pantau agenda lainnya dari
								Pemerintah Provinsi Sulawesi Tengah.
							</p>
						</div>
					) : hasRegistrationUrl ? (
						<div className="space-y-4">
							<p className="text-portal-muted text-xs leading-relaxed">
								Pendaftaran peserta dilakukan melalui tautan resmi penyelenggara di bawah ini.
							</p>
							<a
								href={event.registrationUrl!}
								target="_blank"
								rel="noopener noreferrer"
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-xs font-semibold transition-colors"
							>
								<span>Daftar Sekarang</span>
								<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					) : (
						<div className="bg-portal-bg text-portal-fg-secondary border border-white/15 p-4 text-xs">
							<div className="text-portal-accent flex items-center gap-2 font-mono font-semibold">
								<RiInformationLine className="h-4 w-4 shrink-0" aria-hidden="true" />
								<span>Terbuka untuk Umum · Tanpa Pendaftaran Daring</span>
							</div>
							<p className="text-portal-muted mt-2 leading-relaxed">
								Masyarakat dapat menghadiri kegiatan ini secara langsung sesuai jadwal dan lokasi
								yang tertera tanpa registrasi daring terlebih dahulu.
							</p>
						</div>
					)}
				</div>

				{(event.organizer || event.contactInfo || event.relatedArticle) && (
					<div className="space-y-3 p-6 text-xs lg:p-8">
						<p className="text-portal-muted font-mono">Penyelenggara &amp; Narahubung</p>
						{event.organizer && (
							<p className="font-display text-portal-fg text-sm font-bold">{event.organizer}</p>
						)}
						{event.contactInfo && <p className="text-portal-fg-muted">{event.contactInfo}</p>}
						{event.relatedArticle && (
							<button
								type="button"
								onClick={() => onOpenArticle(event.relatedArticle!.slug)}
								className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent mt-2 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 px-4 text-xs font-semibold transition-colors"
							>
								<span>Baca Artikel Terkait</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						)}
					</div>
				)}

				{relatedEvents.length > 0 && (
					<div className="space-y-3 p-6 lg:p-8">
						<p className="text-portal-accent font-mono text-xs">Agenda Lainnya</p>
						<div className="divide-y divide-white/10 border-t border-white/10">
							{relatedEvents.map((item) => (
								<RelatedEventItem key={item.id} item={item} onOpenEvent={onOpenEvent} />
							))}
						</div>
					</div>
				)}
			</div>
		</aside>
	);
}
