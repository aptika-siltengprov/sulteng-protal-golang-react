import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { downloadEventIcs, filterEvents, type EventTimeFilter } from '../model.public';
import {
	PORTAL_EVENTS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from '../model.mock';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import { EventsCatalogSection } from './events-catalog-section';
import { EventsSpotlightSection } from './events-spotlight-section';

interface PortalEventsPageProps {
	onNavigate: PortalNavigateFn;
	onOpenEvent: (eventId: string) => void;
	organizerEmail?: string;
}

export function PortalEventsPage({
	onNavigate,
	onOpenEvent,
	organizerEmail
}: PortalEventsPageProps) {
	const goToRequestForm = (requestType?: string) => {
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: requestType ? { type: requestType } : undefined
		});
	};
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
		downloadEventIcs(event, organizerEmail);
		setSavedIcsId(event.id);
		window.setTimeout(() => {
			setSavedIcsId((curr) => (curr === event.id ? null : curr));
		}, 2400);
	};

	return (
		<div className="bg-portal-bg" data-testid="events-index-page">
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
							onClick={() => onNavigate('/berita')}
							className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors"
						>
							<span>Baca Berita &amp; Raperda</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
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
					onOpenEvent={onOpenEvent}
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
				onOpenEvent={onOpenEvent}
			/>
		</div>
	);
}
