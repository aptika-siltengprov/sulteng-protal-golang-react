import {
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckLine,
	RiCloseLine,
	RiDownloadLine,
	RiGroupLine,
	RiMapPinLine,
	RiSearchLine,
	RiTimeLine
} from '@remixicon/react';
import { computeEventCapacityStats, type EventTimeFilter } from '../model.public';
import {
	EVENT_CATEGORIES,
	EVENT_FORMATS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from '../model.mock';
import { Reveal } from '@/components/portal';

const TIME_FILTERS: readonly EventTimeFilter[] = ['Semua Jadwal', 'Mendatang', 'Kuota Terbuka'];

function EventRowCard({
	event,
	index,
	isSaved,
	onSaveIcs,
	onOpenEvent
}: {
	event: PortalEvent;
	index: number;
	isSaved: boolean;
	onSaveIcs: (event: PortalEvent) => void;
	onOpenEvent: (eventId: string) => void;
}) {
	const stats = computeEventCapacityStats(event.capacity, event.registeredCount);

	return (
		<Reveal
			delayMs={(index % 2) * 40}
			className="bg-portal-bg hover:bg-portal-surface flex flex-col justify-between gap-6 border-b border-white/10 p-6 transition-colors md:p-8 lg:even:border-l"
		>
			<div className="space-y-4">
				<div className="flex items-start justify-between gap-4">
					<div className="flex items-start gap-3">
						<div className="bg-portal-elevated flex w-14 shrink-0 flex-col items-center border border-white/15 py-2 font-mono">
							<span className="text-portal-fg text-lg leading-none font-bold tabular-nums">
								{event.dayNumber}
							</span>
							<span className="text-portal-accent mt-1 text-[10px] font-semibold">
								{event.monthShort}
							</span>
							<span className="text-portal-muted text-[10px] tabular-nums">{event.year}</span>
						</div>

						<div className="space-y-1">
							<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-[11px]">
								<span className="text-portal-accent">{event.category}</span>
								<span aria-hidden="true">·</span>
								<span className="text-portal-fg-secondary">{event.format}</span>
							</div>
							<p className="text-portal-muted font-mono text-[11px] tabular-nums">
								{event.code} · {event.status}
							</p>
						</div>
					</div>

					<span className="text-portal-fg-secondary shrink-0 font-mono text-[11px] tabular-nums">
						{event.feeLabel}
					</span>
				</div>

				<div className="space-y-2">
					<h3 className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em]">
						{event.title}
					</h3>
					<p className="text-portal-muted text-sm leading-relaxed">{event.summary}</p>
				</div>

				<dl className="grid grid-cols-1 gap-2 border-y border-white/10 py-3.5 text-xs sm:grid-cols-2">
					<div className="text-portal-fg-secondary flex items-start gap-2">
						<RiTimeLine
							className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0"
							aria-hidden="true"
						/>
						<div>
							<dt className="sr-only">Waktu</dt>
							<dd className="font-mono text-[11px] tabular-nums">
								{event.dateRangeLabel} · {event.timeRangeLabel}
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
							<dd className="text-[11px] leading-snug">{event.locationName}</dd>
						</div>
					</div>
				</dl>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
				<span className="text-portal-muted inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
					<RiGroupLine className="text-portal-subtle h-3.5 w-3.5" aria-hidden="true" />
					<span>
						Sisa {stats.remaining} dari {event.capacity} kursi ({stats.percentFilled}%)
					</span>
				</span>

				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => onSaveIcs(event)}
						aria-label={`Simpan jadwal ${event.title} ke kalender (.ics)`}
						className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
					>
						{isSaved ? (
							<>
								<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
								<span>Tersimpan</span>
							</>
						) : (
							<>
								<RiCalendarLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
								<span>.ICS</span>
								<RiDownloadLine className="text-portal-subtle h-3 w-3" aria-hidden="true" />
							</>
						)}
					</button>

					<button
						type="button"
						onClick={() => onOpenEvent(event.id)}
						className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Detail &amp; Daftar</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>
			</div>
		</Reveal>
	);
}

interface EventsCatalogSectionProps {
	totalCount: number;
	filteredEvents: PortalEvent[];
	activeCategory: EventCategory;
	activeFormat: EventFormat;
	timeFilter: EventTimeFilter;
	query: string;
	hasActiveFilters: boolean;
	savedIcsId: string | null;
	onCategoryChange: (category: EventCategory) => void;
	onFormatChange: (format: EventFormat) => void;
	onTimeFilterChange: (filter: EventTimeFilter) => void;
	onQueryChange: (query: string) => void;
	onResetFilters: () => void;
	onSaveIcs: (event: PortalEvent) => void;
	onOpenEvent: (eventId: string) => void;
}

export function EventsCatalogSection({
	totalCount,
	filteredEvents,
	activeCategory,
	activeFormat,
	timeFilter,
	query,
	hasActiveFilters,
	savedIcsId,
	onCategoryChange,
	onFormatChange,
	onTimeFilterChange,
	onQueryChange,
	onResetFilters,
	onSaveIcs,
	onOpenEvent
}: EventsCatalogSectionProps) {
	return (
		<section
			aria-labelledby="events-list-heading"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="space-y-5 border-b border-white/10 px-6 py-10 lg:px-10 lg:py-12">
					<div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
						<div className="space-y-1.5">
							<p className="text-portal-muted font-mono text-xs">
								01. Daftar Agenda Resmi · 13 Kabupaten/Kota
							</p>
							<h2
								id="events-list-heading"
								className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
							>
								Saring menurut kategori, format &amp; kata kunci.
							</h2>
						</div>
						<p
							className="text-portal-muted font-mono text-xs tabular-nums"
							data-testid="events-count"
						>
							Menampilkan {filteredEvents.length} dari {totalCount} acara daerah
						</p>
					</div>

					<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
						<div className="relative lg:col-span-5">
							<label htmlFor="events-search-input" className="sr-only">
								Cari acara daerah
							</label>
							<div className="bg-portal-elevated focus-within:border-portal-accent flex items-center border border-white/15 transition-colors">
								<RiSearchLine
									className="text-portal-muted ml-3.5 h-4 w-4 shrink-0"
									aria-hidden="true"
								/>
								<input
									id="events-search-input"
									type="search"
									value={query}
									onChange={(e) => onQueryChange(e.target.value)}
									placeholder="Cari workshop UMKM, Raperda, OSS, lokasi, atau OPD..."
									className="text-portal-fg placeholder:text-portal-subtle h-10 w-full bg-transparent px-3 text-sm focus:outline-none"
								/>
								{query && (
									<button
										type="button"
										aria-label="Hapus pencarian acara"
										onClick={() => onQueryChange('')}
										className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-9 cursor-pointer items-center justify-center"
									>
										<RiCloseLine className="h-4 w-4" aria-hidden="true" />
									</button>
								)}
							</div>
						</div>

						<div
							role="group"
							aria-label="Saring format acara"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1 lg:col-span-4"
						>
							{EVENT_FORMATS.map((fmt) => {
								const isActive = activeFormat === fmt;
								return (
									<button
										key={fmt}
										type="button"
										aria-pressed={isActive}
										onClick={() => onFormatChange(fmt)}
										className={`h-8 flex-1 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'bg-portal-fg text-portal-bg'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{fmt}
									</button>
								);
							})}
						</div>

						<div
							role="group"
							aria-label="Saring status jadwal"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1 lg:col-span-3"
						>
							{TIME_FILTERS.map((tf) => {
								const isActive = timeFilter === tf;
								return (
									<button
										key={tf}
										type="button"
										aria-pressed={isActive}
										onClick={() => onTimeFilterChange(tf)}
										className={`h-8 flex-1 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'bg-portal-accent text-portal-bg font-semibold'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{tf}
									</button>
								);
							})}
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3">
						<div
							role="group"
							aria-label="Saring kategori acara"
							className="flex flex-wrap items-center gap-1.5"
						>
							{EVENT_CATEGORIES.map((category) => {
								const isActive = activeCategory === category;
								return (
									<button
										key={category}
										type="button"
										aria-pressed={isActive}
										onClick={() => onCategoryChange(category)}
										className={`h-9 shrink-0 cursor-pointer border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'border-portal-fg bg-portal-fg text-portal-bg'
												: 'bg-portal-elevated text-portal-fg-secondary hover:border-portal-accent hover:text-portal-fg border-white/15'
										}`}
									>
										{category}
									</button>
								);
							})}
						</div>

						{hasActiveFilters && (
							<button
								type="button"
								onClick={onResetFilters}
								className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-medium transition-colors"
							>
								<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Reset Filter</span>
							</button>
						)}
					</div>
				</div>

				{filteredEvents.length > 0 ? (
					<div className="grid grid-cols-1 lg:grid-cols-2">
						{filteredEvents.map((event, idx) => (
							<EventRowCard
								key={event.id}
								event={event}
								index={idx}
								isSaved={savedIcsId === event.id}
								onSaveIcs={onSaveIcs}
								onOpenEvent={onOpenEvent}
							/>
						))}
					</div>
				) : (
					<div className="px-6 py-16 text-center lg:px-10">
						<p className="font-display text-portal-fg text-lg font-bold">
							Tidak ada acara yang cocok dengan filter saat ini.
						</p>
						<p className="text-portal-muted mt-2 text-sm">
							Ubah kata kunci pencarian atau reset filter untuk melihat seluruh jadwal resmi
							Pemerintah Provinsi Sulawesi Tengah.
						</p>
						<button
							type="button"
							onClick={onResetFilters}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold transition-colors"
						>
							<span>Tampilkan Semua Acara</span>
						</button>
					</div>
				)}
			</div>
		</section>
	);
}
