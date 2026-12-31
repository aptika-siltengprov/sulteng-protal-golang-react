import {
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckLine,
	RiDownloadLine,
	RiMapPinLine,
	RiTimeLine
} from '@remixicon/react';
import { useState } from 'react';
import { ResilientImage } from '@/components/portal';
import {
	derivePublicEventPresentation,
	downloadPublicEventIcs,
	type PortalEvent
} from '@/features/events';
import type { ArticleEventBlock } from '../model.blocks';

function resolveEmbeddedEvents(
	eventIds: readonly string[],
	embeddedEvents: readonly PortalEvent[]
): PortalEvent[] {
	const byKey = new Map<string, PortalEvent>();
	for (const event of embeddedEvents) {
		byKey.set(event.id.toLowerCase(), event);
		byKey.set(event.slug.toLowerCase(), event);
	}
	const resolved: PortalEvent[] = [];
	const seen = new Set<string>();
	for (const rawId of eventIds) {
		const match = byKey.get(rawId.trim().toLowerCase());
		if (match && !seen.has(match.id)) {
			seen.add(match.id);
			resolved.push(match);
		}
	}
	return resolved;
}

interface ArticleEventCardItemProps {
	event: PortalEvent;
	isFeatured: boolean;
	isSaved: boolean;
	onSaveCalendar: (event: PortalEvent) => void;
	onOpenEvent?: (eventSlug: string) => void;
}

function ArticleEventCardItem({
	event,
	isFeatured,
	isSaved,
	onSaveCalendar,
	onOpenEvent
}: ArticleEventCardItemProps) {
	const presentation = derivePublicEventPresentation(event);
	const categoryLabel = event.category?.name ?? 'Acara Daerah';
	const feeLabel = event.feeLabel ?? 'Gratis';
	const organizerLabel = event.organizer ?? 'Pemerintah Provinsi Sulawesi Tengah';

	return (
		<div className="bg-portal-bg hover:bg-portal-surface grid grid-cols-1 gap-5 p-5 transition-colors sm:p-6 md:grid-cols-12">
			<div
				className={`flex gap-4 ${
					isFeatured ? 'md:col-span-4 md:flex-col' : 'md:col-span-2 md:flex-col'
				}`}
			>
				{isFeatured ? (
					<div className="bg-portal-elevated relative aspect-[16/10] w-full overflow-hidden border border-white/10">
						<ResilientImage
							src={event.coverImageUrl ?? ''}
							alt={event.imageAlt ?? event.title}
							title={event.title}
							priority
							className="h-full w-full"
						/>
						<div
							aria-hidden="true"
							className="from-portal-bg/85 via-portal-bg/20 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
						/>
						<div className="bg-portal-bg/90 absolute bottom-3 left-3 flex items-center gap-2.5 border border-white/20 px-3 py-1.5 font-mono backdrop-blur-sm">
							<span className="text-portal-fg text-lg leading-none font-bold tabular-nums">
								{presentation.display.dayNumber}
							</span>
							<div className="text-[10px] leading-tight">
								<span className="text-portal-accent block font-semibold">
									{presentation.display.monthShort}
								</span>
								<span className="text-portal-fg-secondary tabular-nums">
									{presentation.display.year}
								</span>
							</div>
						</div>
					</div>
				) : (
					<div className="flex items-start gap-3 md:flex-col">
						<div className="bg-portal-elevated flex w-16 shrink-0 flex-col items-center border border-white/15 py-3 font-mono md:w-full">
							<span className="text-portal-fg text-2xl leading-none font-bold tabular-nums">
								{presentation.display.dayNumber}
							</span>
							<span className="text-portal-accent mt-1 text-[11px] font-semibold">
								{presentation.display.monthShort}
							</span>
							<span className="text-portal-muted text-[10px] tabular-nums">
								{presentation.display.year}
							</span>
						</div>

						<div className="space-y-1 md:hidden">
							<p className="text-portal-accent font-mono text-[11px]">{categoryLabel}</p>
							<p className="text-portal-muted font-mono text-[11px]">
								{presentation.modeLabel} · {presentation.statusLabel}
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
					<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-[11px]">
						<span className="text-portal-accent">{categoryLabel}</span>
						<span aria-hidden="true">·</span>
						<span className="text-portal-fg-secondary">{presentation.modeLabel}</span>
						<span aria-hidden="true">·</span>
						<span>{presentation.statusLabel}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">{feeLabel}</span>
					</div>

					<h4 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
						{event.title}
					</h4>

					{event.summary && (
						<p className="text-portal-fg-muted text-xs leading-relaxed">{event.summary}</p>
					)}

					<dl className="grid grid-cols-1 gap-2 border-y border-white/10 py-3 text-xs sm:grid-cols-2">
						<div className="text-portal-fg-secondary flex items-start gap-2">
							<RiTimeLine
								className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0"
								aria-hidden="true"
							/>
							<div>
								<dt className="sr-only">Waktu</dt>
								<dd className="font-mono text-[11px] tabular-nums">
									{presentation.display.dateRangeLabel} · {presentation.display.timeRangeLabel}
								</dd>
							</div>
						</div>

						<div className="text-portal-fg-secondary flex items-start gap-2">
							<RiMapPinLine
								className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0"
								aria-hidden="true"
							/>
							<div>
								<dt className="sr-only">Lokasi</dt>
								<dd className="text-[11px] leading-snug">{presentation.locationLabel}</dd>
							</div>
						</div>
					</dl>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3">
					<p className="text-portal-muted font-mono text-[11px] tabular-nums">
						{organizerLabel}
						{presentation.capacityStats && event.capacity !== null && event.capacity !== undefined
							? ` · Sisa ${presentation.capacityStats.remaining} dari ${event.capacity} kursi`
							: ''}
					</p>

					<div className="flex flex-wrap items-center gap-2">
						{!presentation.isCancelled && (
							<button
								type="button"
								onClick={() => onSaveCalendar(event)}
								aria-label={`Simpan jadwal ${event.title} ke kalender (.ics)`}
								className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
							>
								{isSaved ? (
									<>
										<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
										<span>Kalender Disimpan</span>
									</>
								) : (
									<>
										<RiCalendarLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
										<span>Simpan .ICS</span>
										<RiDownloadLine className="text-portal-subtle h-3 w-3" aria-hidden="true" />
									</>
								)}
							</button>
						)}

						{onOpenEvent && (
							<button
								type="button"
								onClick={() => onOpenEvent(event.slug)}
								className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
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
}

interface ArticleEventBlockViewProps {
	block: ArticleEventBlock;
	embeddedEvents?: readonly PortalEvent[];
	onOpenEvent?: (eventSlug: string) => void;
	onNavigateEventsIndex?: () => void;
	organizerEmail?: string;
}

export function ArticleEventBlockView({
	block,
	embeddedEvents = [],
	onOpenEvent,
	onNavigateEventsIndex,
	organizerEmail
}: ArticleEventBlockViewProps) {
	const [savedIcsId, setSavedIcsId] = useState<string | null>(null);
	const events = resolveEmbeddedEvents(block.eventIds, embeddedEvents);

	if (events.length === 0) {
		return null;
	}

	const handleSaveCalendar = (event: PortalEvent) => {
		downloadPublicEventIcs(event, organizerEmail);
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
			className="bg-portal-surface scroll-mt-24 border border-white/10"
		>
			<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-end sm:px-6">
				<div className="space-y-1">
					<p className="text-portal-accent font-mono text-xs tabular-nums">
						Blok Agenda &amp; Acara · {events.length} Jadwal Terkait
					</p>
					{block.title && (
						<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
							{block.title}
						</h3>
					)}
					{block.subtitle && <p className="text-portal-muted text-xs">{block.subtitle}</p>}
				</div>

				{onNavigateEventsIndex && (
					<button
						type="button"
						onClick={onNavigateEventsIndex}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
					>
						<span>Semua Acara</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				)}
			</div>

			<div className="divide-y divide-white/10">
				{events.map((event) => (
					<ArticleEventCardItem
						key={event.id}
						event={event}
						isFeatured={isFeatured}
						isSaved={savedIcsId === event.id}
						onSaveCalendar={handleSaveCalendar}
						onOpenEvent={onOpenEvent}
					/>
				))}
			</div>
		</section>
	);
}
