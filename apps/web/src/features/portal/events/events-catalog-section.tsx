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
import { computeEventCapacityStats, type EventTimeFilter } from '../model.events';
import {
	EVENT_CATEGORIES,
	EVENT_FORMATS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from '../model.events-data';
import { Reveal } from '../reveal';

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
			className="flex flex-col justify-between gap-6 border-b border-white/10 bg-[#0B0B0C] p-6 transition-colors hover:bg-[#101014] md:p-8 lg:even:border-l"
		>
			<div className="space-y-4">
				<div className="flex items-start justify-between gap-4">
					<div className="flex items-start gap-3">
						<div className="flex w-14 shrink-0 flex-col items-center border border-white/15 bg-[#131316] py-2 font-mono">
							<span className="text-lg leading-none font-bold text-[#F4F4F0] tabular-nums">
								{event.dayNumber}
							</span>
							<span className="mt-1 text-[10px] font-semibold text-[#FF4D24]">
								{event.monthShort}
							</span>
							<span className="text-[10px] text-[#8E8E95] tabular-nums">{event.year}</span>
						</div>

						<div className="space-y-1">
							<div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8E8E95]">
								<span className="text-[#FF4D24]">{event.category}</span>
								<span aria-hidden="true">·</span>
								<span className="text-[#D4D4D8]">{event.format}</span>
							</div>
							<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
								{event.code} · {event.status}
							</p>
						</div>
					</div>

					<span className="shrink-0 font-mono text-[11px] text-[#D4D4D8] tabular-nums">
						{event.feeLabel}
					</span>
				</div>

				<div className="space-y-2">
					<h3 className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
						{event.title}
					</h3>
					<p className="text-sm leading-relaxed text-[#8E8E95]">{event.summary}</p>
				</div>

				<dl className="grid grid-cols-1 gap-2 border-y border-white/10 py-3.5 text-xs sm:grid-cols-2">
					<div className="flex items-start gap-2 text-[#D4D4D8]">
						<RiTimeLine className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]" aria-hidden="true" />
						<div>
							<dt className="sr-only">Waktu</dt>
							<dd className="font-mono text-[11px] tabular-nums">
								{event.dateRangeLabel} · {event.timeRangeLabel}
							</dd>
						</div>
					</div>
					<div className="flex items-start gap-2 text-[#D4D4D8]">
						<RiMapPinLine
							className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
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
				<span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E8E95] tabular-nums">
					<RiGroupLine className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
					<span>
						Sisa {stats.remaining} dari {event.capacity} kursi ({stats.percentFilled}%)
					</span>
				</span>

				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => onSaveIcs(event)}
						aria-label={`Simpan jadwal ${event.title} ke kalender (.ics)`}
						className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
					>
						{isSaved ? (
							<>
								<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
								<span>Tersimpan</span>
							</>
						) : (
							<>
								<RiCalendarLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
								<span>.ICS</span>
								<RiDownloadLine className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
							</>
						)}
					</button>

					<button
						type="button"
						onClick={() => onOpenEvent(event.id)}
						className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-3.5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="space-y-5 border-b border-white/10 px-6 py-10 lg:px-10 lg:py-12">
					<div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
						<div className="space-y-1.5">
							<p className="font-mono text-xs text-[#8E8E95]">
								01. Daftar Agenda Resmi · 13 Kabupaten/Kota
							</p>
							<h2
								id="events-list-heading"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
							>
								Saring menurut kategori, format &amp; kata kunci.
							</h2>
						</div>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums" data-testid="events-count">
							Menampilkan {filteredEvents.length} dari {totalCount} acara daerah
						</p>
					</div>

					<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
						<div className="relative lg:col-span-5">
							<label htmlFor="events-search-input" className="sr-only">
								Cari acara daerah
							</label>
							<div className="flex items-center border border-white/15 bg-[#131316] transition-colors focus-within:border-[#FF4D24]">
								<RiSearchLine
									className="ml-3.5 h-4 w-4 shrink-0 text-[#8E8E95]"
									aria-hidden="true"
								/>
								<input
									id="events-search-input"
									type="search"
									value={query}
									onChange={(e) => onQueryChange(e.target.value)}
									placeholder="Cari workshop UMKM, Raperda, OSS, lokasi, atau OPD..."
									className="h-10 w-full bg-transparent px-3 text-sm text-[#F4F4F0] placeholder:text-[#71717A] focus:outline-none"
								/>
								{query && (
									<button
										type="button"
										aria-label="Hapus pencarian acara"
										onClick={() => onQueryChange('')}
										className="inline-flex h-10 w-9 cursor-pointer items-center justify-center text-[#8E8E95] hover:text-[#F4F4F0]"
									>
										<RiCloseLine className="h-4 w-4" aria-hidden="true" />
									</button>
								)}
							</div>
						</div>

						<div
							role="group"
							aria-label="Saring format acara"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1 lg:col-span-4"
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
												? 'bg-[#F4F4F0] text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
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
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1 lg:col-span-3"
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
												? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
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
												? 'border-[#F4F4F0] bg-[#F4F4F0] text-[#0B0B0C]'
												: 'border-white/15 bg-[#131316] text-[#D4D4D8] hover:border-[#FF4D24] hover:text-[#F4F4F0]'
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
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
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
						<p className="font-display text-lg font-bold text-[#F4F4F0]">
							Tidak ada acara yang cocok dengan filter saat ini.
						</p>
						<p className="mt-2 text-sm text-[#8E8E95]">
							Ubah kata kunci pencarian atau reset filter untuk melihat seluruh jadwal resmi
							Pemerintah Provinsi Sulawesi Tengah.
						</p>
						<button
							type="button"
							onClick={onResetFilters}
							className="mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
						>
							<span>Tampilkan Semua Acara</span>
						</button>
					</div>
				)}
			</div>
		</section>
	);
}
