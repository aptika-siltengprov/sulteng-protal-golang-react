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
import { Reveal } from '@/components/portal';
import {
	computePublicEventCapacityStats,
	derivePublicEventStatus,
	formatPublicEventDisplay,
	formatPublicEventLocation,
	PUBLIC_ATTENDANCE_MODE_LABELS,
	type PublicEventAttendanceMode,
	type PublicEventTimeframe
} from '../model.public';
import type { PortalEvent, PublicEventCategory } from '../queries';

const ATTENDANCE_MODE_OPTIONS: ReadonlyArray<{
	value: PublicEventAttendanceMode | '';
	label: string;
}> = [
	{ value: '', label: 'Semua Format' },
	{ value: 'in_person', label: 'Luring' },
	{ value: 'online', label: 'Daring' },
	{ value: 'hybrid', label: 'Hibrida' }
];

const TIMEFRAME_OPTIONS: ReadonlyArray<{
	value: PublicEventTimeframe;
	label: string;
}> = [
	{ value: 'all', label: 'Semua Jadwal' },
	{ value: 'upcoming', label: 'Mendatang' },
	{ value: 'past', label: 'Selesai' }
];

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
	onOpenEvent: (slug: string) => void;
}) {
	const stats = computePublicEventCapacityStats(event.capacity, event.registeredCount);
	const display = formatPublicEventDisplay(event);
	const statusLabel = derivePublicEventStatus(event);
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode];
	const locationLabel = formatPublicEventLocation(event) ?? '—';
	const isCancelled = event.status === 'cancelled';

	return (
		<Reveal
			delayMs={(index % 2) * 40}
			className="bg-portal-bg hover:bg-portal-surface flex flex-col justify-between gap-6 border-b border-white/10 p-6 transition-colors md:p-8 lg:even:border-l"
		>
			<div
				data-testid={`event-card-${event.slug}`}
				className="flex h-full flex-col justify-between gap-6"
			>
				<div className="space-y-4">
					<div className="flex items-start justify-between gap-4">
						<div className="flex items-start gap-3">
							<div className="bg-portal-elevated flex w-14 shrink-0 flex-col items-center border border-white/15 py-2 font-mono">
								<span className="text-portal-fg text-lg leading-none font-bold tabular-nums">
									{display.dayNumber}
								</span>
								<span className="text-portal-accent mt-1 text-[10px] font-semibold">
									{display.monthShort}
								</span>
								<span className="text-portal-muted text-[10px] tabular-nums">{display.year}</span>
							</div>

							<div className="space-y-1">
								<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-[11px]">
									{event.category?.name && (
										<>
											<span className="text-portal-accent">{event.category.name}</span>
											<span aria-hidden="true">·</span>
										</>
									)}
									<span className="text-portal-fg-secondary">{modeLabel}</span>
								</div>
								<p className="text-portal-muted font-mono text-[11px]">
									<span
										className={
											isCancelled
												? 'border-portal-danger/40 bg-portal-danger/10 text-portal-danger border px-1.5 py-0.5'
												: undefined
										}
									>
										{statusLabel}
									</span>
								</p>
							</div>
						</div>

						{event.feeLabel && (
							<span className="text-portal-fg-secondary shrink-0 font-mono text-[11px] tabular-nums">
								{event.feeLabel}
							</span>
						)}
					</div>

					<div className="space-y-2">
						<h3 className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em]">
							{event.title}
						</h3>
						{event.summary && (
							<p className="text-portal-muted text-sm leading-relaxed">{event.summary}</p>
						)}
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
									{display.dateRangeLabel}
									{display.timeRangeLabel ? ` · ${display.timeRangeLabel}` : ''}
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
								<dd className="text-[11px] leading-snug">{locationLabel}</dd>
							</div>
						</div>
					</dl>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
					{stats && event.capacity !== null ? (
						<span className="text-portal-muted inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
							<RiGroupLine className="text-portal-subtle h-3.5 w-3.5" aria-hidden="true" />
							<span>
								Sisa {stats.remaining} dari {event.capacity} kursi ({stats.percentFilled}%)
							</span>
						</span>
					) : (
						<span />
					)}

					<div className="flex flex-wrap items-center gap-2">
						{!isCancelled && (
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
						)}

						<button
							type="button"
							onClick={() => onOpenEvent(event.slug)}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>{isCancelled ? 'Lihat Detail' : 'Detail & Daftar'}</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			</div>
		</Reveal>
	);
}

interface EventsCatalogSectionProps {
	totalCount: number;
	events: PortalEvent[];
	categories: PublicEventCategory[];
	activeCategorySlug: string;
	activeAttendanceMode: PublicEventAttendanceMode | '';
	timeframe: PublicEventTimeframe;
	query: string;
	hasActiveFilters: boolean;
	isError: boolean;
	isLoading: boolean;
	savedIcsId: string | null;
	onCategoryChange: (slug: string) => void;
	onAttendanceModeChange: (mode: PublicEventAttendanceMode | '') => void;
	onTimeframeChange: (timeframe: PublicEventTimeframe) => void;
	onQueryChange: (query: string) => void;
	onResetFilters: () => void;
	onRetry?: () => void;
	onSaveIcs: (event: PortalEvent) => void;
	onOpenEvent: (slug: string) => void;
}

export function EventsCatalogSection({
	totalCount,
	events,
	categories,
	activeCategorySlug,
	activeAttendanceMode,
	timeframe,
	query,
	hasActiveFilters,
	isError,
	isLoading,
	savedIcsId,
	onCategoryChange,
	onAttendanceModeChange,
	onTimeframeChange,
	onQueryChange,
	onResetFilters,
	onRetry,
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
							Menampilkan {events.length} dari {totalCount} acara daerah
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
							{ATTENDANCE_MODE_OPTIONS.map((option) => {
								const isActive = activeAttendanceMode === option.value;
								return (
									<button
										key={option.label}
										type="button"
										aria-pressed={isActive}
										onClick={() => onAttendanceModeChange(option.value)}
										className={`h-8 flex-1 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'bg-portal-fg text-portal-bg'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{option.label}
									</button>
								);
							})}
						</div>

						<div
							role="group"
							aria-label="Saring status jadwal"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1 lg:col-span-3"
						>
							{TIMEFRAME_OPTIONS.map((option) => {
								const isActive = timeframe === option.value;
								return (
									<button
										key={option.value}
										type="button"
										aria-pressed={isActive}
										onClick={() => onTimeframeChange(option.value)}
										className={`h-8 flex-1 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'bg-portal-accent text-portal-bg font-semibold'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{option.label}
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
							<button
								type="button"
								aria-pressed={activeCategorySlug === ''}
								onClick={() => onCategoryChange('')}
								className={`h-9 shrink-0 cursor-pointer border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
									activeCategorySlug === ''
										? 'border-portal-fg bg-portal-fg text-portal-bg'
										: 'bg-portal-elevated text-portal-fg-secondary hover:border-portal-accent hover:text-portal-fg border-white/15'
								}`}
							>
								Semua Acara
							</button>
							{categories.map((category) => {
								const isActive = activeCategorySlug === category.slug;
								return (
									<button
										key={category.id}
										type="button"
										aria-pressed={isActive}
										onClick={() => onCategoryChange(category.slug)}
										className={`h-9 shrink-0 cursor-pointer border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'border-portal-fg bg-portal-fg text-portal-bg'
												: 'bg-portal-elevated text-portal-fg-secondary hover:border-portal-accent hover:text-portal-fg border-white/15'
										}`}
									>
										{category.name}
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

				{isError ? (
					<div data-testid="events-error-state" className="px-6 py-16 text-center lg:px-10">
						<p className="font-display text-portal-fg text-lg font-bold">
							Gagal memuat jadwal acara resmi.
						</p>
						<p className="text-portal-muted mt-2 text-sm">
							Terjadi gangguan saat menghubungi layanan agenda daerah. Silakan coba lagi beberapa
							saat.
						</p>
						{onRetry && (
							<button
								type="button"
								onClick={onRetry}
								className="bg-portal-fg text-portal-bg hover:bg-portal-accent mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold transition-colors"
							>
								<span>Coba Lagi</span>
							</button>
						)}
					</div>
				) : isLoading ? (
					<div className="px-6 py-16 text-center lg:px-10">
						<p className="text-portal-muted font-mono text-xs">Memuat jadwal acara resmi...</p>
					</div>
				) : events.length > 0 ? (
					<div className="grid grid-cols-1 lg:grid-cols-2">
						{events.map((event, idx) => (
							<EventRowCard
								key={event.id}
								event={event}
								index={idx}
								isSaved={savedIcsId === event.slug}
								onSaveIcs={onSaveIcs}
								onOpenEvent={onOpenEvent}
							/>
						))}
					</div>
				) : hasActiveFilters ? (
					<div
						data-testid="events-filtered-empty-state"
						className="px-6 py-16 text-center lg:px-10"
					>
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
				) : (
					<div data-testid="events-empty-state" className="px-6 py-16 text-center lg:px-10">
						<p className="font-display text-portal-fg text-lg font-bold">
							Belum ada jadwal acara resmi.
						</p>
						<p className="text-portal-muted mt-2 text-sm">
							Agenda pelatihan, uji publik, dan kegiatan resmi Pemerintah Provinsi Sulawesi Tengah
							akan ditampilkan di sini.
						</p>
					</div>
				)}
			</div>
		</section>
	);
}
