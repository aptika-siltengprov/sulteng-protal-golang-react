import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { downloadEventIcs, filterEvents, type EventTimeFilter } from '../model.events';
import {
	PORTAL_EVENTS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from '../model.events-data';
import { usePortal } from '../portal-context';
import { PortalPageHero } from '../portal-page-hero';
import { EventsCatalogSection } from './events-catalog-section';
import { EventsSpotlightSection } from './events-spotlight-section';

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

			{spotlightEvent && (
				<EventsSpotlightSection
					event={spotlightEvent}
					isSaved={savedIcsId === spotlightEvent.id}
					onSaveIcs={handleSaveIcs}
					onOpenEvent={openEvent}
				/>
			)}

			<EventsCatalogSection
				totalCount={events.length}
				filteredEvents={filteredEvents}
				activeCategory={activeCategory}
				activeFormat={activeFormat}
				timeFilter={timeFilter}
				query={query}
				hasActiveFilters={hasActiveFilters}
				savedIcsId={savedIcsId}
				onCategoryChange={setActiveCategory}
				onFormatChange={setActiveFormat}
				onTimeFilterChange={setTimeFilter}
				onQueryChange={setQuery}
				onResetFilters={handleResetFilters}
				onSaveIcs={handleSaveIcs}
				onOpenEvent={openEvent}
			/>
		</div>
	);
}
