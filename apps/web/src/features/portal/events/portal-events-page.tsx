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
import { useMemo, useState } from 'react';
import {
	computeEventCapacityStats,
	downloadEventIcs,
	filterEvents,
	type EventTimeFilter
} from '../model.events';
import {
	EVENT_CATEGORIES,
	EVENT_FORMATS,
	PORTAL_EVENTS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from '../model.events-data';
import { usePortal } from '../portal-context';
import { PortalPageHero } from '../portal-page-hero';
import { ResilientImage } from '../resilient-image';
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

export function PortalEventsPage() {
	const { navigate, openEvent, goToRequestForm } = usePortal();
	const [activeCategory, setActiveCategory] = useState<EventCategory>('Semua Acara');
	const [activeFormat, setActiveFormat] = useState<EventFormat>('Semua Format');
	const [timeFilter, setTimeFilter] = useState<EventTimeFilter>('Semua Jadwal');
	const [query, setQuery] = useState('');
	const [savedIcsId, setSavedIcsId] = useState<string | null>(null);

	const events = PORTAL_EVENTS;

	const spotlightEvent = useMemo(() => events.find((ev) => ev.featured) ?? events[0], [events]);

	const filteredEvents = useMemo(
		() => filterEvents(events, activeCategory, activeFormat, query, timeFilter),
		[events, activeCategory, activeFormat, query, timeFilter]
	);

	const hasActiveFilters =
		activeCategory !== 'Semua Acara' ||
		activeFormat !== 'Semua Format' ||
		timeFilter !== 'Semua Jadwal' ||
		query.trim().length > 0;

	const handleResetFilters = () => {
		setActiveCategory('Semua Acara');
		setActiveFormat('Semua Format');
		setTimeFilter('Semua Jadwal');
		setQuery('');
	};

	const handleSaveIcs = (event: PortalEvent) => {
		downloadEventIcs(event);
		setSavedIcsId(event.id);
		window.setTimeout(() => {
			setSavedIcsId((curr) => (curr === event.id ? null : curr));
		}, 2400);
	};

	const spotlightStats = spotlightEvent
		? computeEventCapacityStats(spotlightEvent.capacity, spotlightEvent.registeredCount)
		: null;

	return (
		<div className="bg-[#0B0B0C]" data-testid="events-index-page">
			<PortalPageHero
				indexLabel="Halaman 04 · Agenda & Acara Daerah"
				breadcrumbLabel="Agenda & Acara"
				eyebrow="Kalender Resmi Pemprov Sulawesi Tengah · Tanpa Login Wajib"
				mutedHeadline="Jadwal pelatihan, uji publik, layanan jemput bola & festival."
				primaryHeadline="Temukan acara resmi daerah, simpan ke kalender, dan daftar langsung."
				description="Seluruh agenda terbuka Pemerintah Provinsi Sulawesi Tengah di 13 kabupaten/kota lengkap dengan susunan acara, narasumber, kuota kursi, dan unduhan kalender (.ics)."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => navigate('/berita')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Baca Berita &amp; Raperda</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<span>Ajukan Info Acara PPID</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			{spotlightEvent && spotlightStats && (
				<section
					aria-labelledby="spotlight-event-heading"
					className="border-b border-white/10 bg-[#0E0E11]"
				>
					<div className="mx-auto max-w-[1440px]">
						<div className="grid grid-cols-1 lg:grid-cols-12">
							<div className="relative min-h-[260px] overflow-hidden border-b border-white/10 bg-[#131316] lg:col-span-5 lg:border-r lg:border-b-0">
								<ResilientImage
									src={spotlightEvent.image}
									alt={spotlightEvent.imageAlt}
									title={spotlightEvent.title}
									priority
									className="h-full w-full"
								/>
								<div
									aria-hidden="true"
									className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/85 via-[#0B0B0C]/20 to-transparent"
								/>
								<div className="absolute bottom-5 left-5 flex items-center gap-3 border border-white/20 bg-[#0B0B0C]/90 px-3.5 py-2 font-mono backdrop-blur-sm">
									<span className="text-2xl leading-none font-bold text-[#F4F4F0] tabular-nums">
										{spotlightEvent.dayNumber}
									</span>
									<div className="text-[11px] leading-tight">
										<span className="block font-semibold text-[#FF4D24]">
											{spotlightEvent.monthShort}
										</span>
										<span className="text-[#D4D4D8] tabular-nums">{spotlightEvent.year}</span>
									</div>
								</div>
							</div>

							<div className="flex flex-col justify-between gap-6 p-6 lg:col-span-7 lg:p-10">
								<div className="space-y-3">
									<p className="font-mono text-xs text-[#FF4D24]">
										Agenda Sorotan · {spotlightEvent.code} · {spotlightEvent.category}
									</p>
									<h2
										id="spotlight-event-heading"
										className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.08] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0]"
									>
										{spotlightEvent.title}
									</h2>
									<p className="max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
										{spotlightEvent.summary}
									</p>
								</div>

								<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
									<div>
										<dt className="font-mono text-[11px] text-[#8E8E95]">Jadwal</dt>
										<dd className="mt-1 font-mono text-[#F4F4F0] tabular-nums">
											{spotlightEvent.dateRangeLabel}
										</dd>
										<dd className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
											{spotlightEvent.timeRangeLabel}
										</dd>
									</div>
									<div>
										<dt className="font-mono text-[11px] text-[#8E8E95]">Lokasi</dt>
										<dd className="mt-1 text-[#F4F4F0]">{spotlightEvent.locationName}</dd>
										<dd className="text-[11px] text-[#A1A1AA]">{spotlightEvent.format}</dd>
									</div>
									<div>
										<dt className="font-mono text-[11px] text-[#8E8E95]">Ketersediaan Kursi</dt>
										<dd className="mt-1 font-mono text-[#F4F4F0] tabular-nums">
											Sisa {spotlightStats.remaining} / {spotlightEvent.capacity}
										</dd>
										<dd className="font-mono text-[11px] text-[#FF4D24]">
											{spotlightEvent.feeLabel}
										</dd>
									</div>
								</dl>

								<div className="flex flex-wrap items-center gap-3">
									<button
										type="button"
										onClick={() => openEvent(spotlightEvent.id)}
										className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#F4F4F0] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
									>
										<span>Buka Detail &amp; Daftar</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>

									<button
										type="button"
										onClick={() => handleSaveIcs(spotlightEvent)}
										className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
									>
										{savedIcsId === spotlightEvent.id ? (
											<>
												<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
												<span>Kalender Disimpan</span>
											</>
										) : (
											<>
												<RiCalendarLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
												<span>Simpan .ICS</span>
											</>
										)}
									</button>
								</div>
							</div>
						</div>
					</div>
				</section>
			)}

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
							<p
								className="font-mono text-xs text-[#8E8E95] tabular-nums"
								data-testid="events-count"
							>
								Menampilkan {filteredEvents.length} dari {events.length} acara daerah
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
										onChange={(e) => setQuery(e.target.value)}
										placeholder="Cari workshop UMKM, Raperda, OSS, lokasi, atau OPD..."
										className="h-10 w-full bg-transparent px-3 text-sm text-[#F4F4F0] placeholder:text-[#71717A] focus:outline-none"
									/>
									{query && (
										<button
											type="button"
											aria-label="Hapus pencarian acara"
											onClick={() => setQuery('')}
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
											onClick={() => setActiveFormat(fmt)}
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
											onClick={() => setTimeFilter(tf)}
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
											onClick={() => setActiveCategory(category)}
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
									onClick={handleResetFilters}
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
									onSaveIcs={handleSaveIcs}
									onOpenEvent={openEvent}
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
								onClick={handleResetFilters}
								className="mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
							>
								<span>Tampilkan Semua Acara</span>
							</button>
						</div>
					)}
				</div>
			</section>
		</div>
	);
}
