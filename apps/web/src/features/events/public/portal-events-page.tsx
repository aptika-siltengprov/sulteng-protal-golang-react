import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import {
	downloadPublicEventIcs,
	selectSpotlightEvent,
	type PublicEventAttendanceMode,
	type PublicEventTimeframe
} from '../model.public';
import type { PortalEvent, PublicEventCategory } from '../queries';
import { EventsCatalogSection } from './events-catalog-section';
import { EventsSpotlightSection } from './events-spotlight-section';

export interface PortalEventsPageFilters {
	search: string;
	categorySlug: string;
	attendanceMode: PublicEventAttendanceMode | '';
	timeframe: PublicEventTimeframe;
}

interface PortalEventsPageProps {
	events: PortalEvent[];
	spotlightCandidates: PortalEvent[];
	categories: PublicEventCategory[];
	totalItems: number;
	filters: PortalEventsPageFilters;
	isLoading: boolean;
	isError: boolean;
	onFilterChange: (next: Partial<PortalEventsPageFilters>) => void;
	onResetFilters: () => void;
	onRetry?: () => void;
	onNavigate: PortalNavigateFn;
	onOpenEvent: (slug: string) => void;
	organizerEmail?: string;
}

export function PortalEventsPage({
	events,
	spotlightCandidates,
	categories,
	totalItems,
	filters,
	isLoading,
	isError,
	onFilterChange,
	onResetFilters,
	onRetry,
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
	const [savedIcsId, setSavedIcsId] = useState<string | null>(null);

	const spotlightEvent = useMemo(
		() => selectSpotlightEvent(spotlightCandidates),
		[spotlightCandidates]
	);

	const hasActiveFilters =
		filters.categorySlug !== '' ||
		filters.attendanceMode !== '' ||
		filters.timeframe !== 'all' ||
		filters.search.trim().length > 0;

	const handleSaveIcs = (event: PortalEvent) => {
		downloadPublicEventIcs(event, organizerEmail);
		setSavedIcsId(event.slug);
		window.setTimeout(() => {
			setSavedIcsId((curr) => (curr === event.slug ? null : curr));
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

			{spotlightEvent && !isError && (
				<EventsSpotlightSection
					event={spotlightEvent}
					isSaved={savedIcsId === spotlightEvent.slug}
					onSaveIcs={handleSaveIcs}
					onOpenEvent={onOpenEvent}
				/>
			)}

			<EventsCatalogSection
				totalCount={totalItems}
				events={events}
				categories={categories}
				activeCategorySlug={filters.categorySlug}
				activeAttendanceMode={filters.attendanceMode}
				timeframe={filters.timeframe}
				query={filters.search}
				hasActiveFilters={hasActiveFilters}
				isError={isError}
				isLoading={isLoading}
				savedIcsId={savedIcsId}
				onCategoryChange={(categorySlug) => onFilterChange({ categorySlug })}
				onAttendanceModeChange={(attendanceMode) => onFilterChange({ attendanceMode })}
				onTimeframeChange={(timeframe) => onFilterChange({ timeframe })}
				onQueryChange={(search) => onFilterChange({ search })}
				onResetFilters={onResetFilters}
				onRetry={onRetry}
				onSaveIcs={handleSaveIcs}
				onOpenEvent={onOpenEvent}
			/>
		</div>
	);
}
