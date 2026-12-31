import {
	RiArrowLeftSLine,
	RiArrowRightDownLine,
	RiArrowRightSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiSearchLine
} from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';
import {
	derivePublicArticlePresentation,
	listPublicArticlesQueryOptions
} from '@/features/articles';
import { PORTAL_EVENTS } from '@/features/events';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS } from '@/features/media';
import { PPID_DOCUMENTS } from '@/features/ppid';
import { OPD_DIRECTORY } from '@/features/profile';
import { PUBLIC_SERVICES } from '@/features/services';
import {
	APBD_SECTORS,
	JDIH_REGULATIONS,
	LPSE_TENDERS,
	OPEN_DATASETS,
	UMKM_PRODUCTS
} from '@/features/transparency';
import type { apiClient as defaultApiClient } from '@/lib/api/client';
import { searchPortalItems, type PortalSearchResult } from './model';
import { HERO_SLIDES, INTEGRATED_SYSTEMS, POPULAR_SEARCH_TAGS, PORTAL_METRICS } from './model.mock';
import { computeParallaxOffset } from '@/components/portal';
import type { PortalRoute } from '@/components/portal';
import { ResilientImage } from '@/components/portal';
import { useSectionScrollProgress } from '@/components/portal';

const MIN_ARTICLE_SEARCH_LENGTH = 2;
const ARTICLE_SEARCH_PAGE_SIZE = 5;
const MAX_HERO_SEARCH_RESULTS = 10;

interface PortalHeroSectionProps {
	apiClient?: typeof defaultApiClient;
	onSelectSearchResult: (result: PortalSearchResult) => void;
	onNavigate: (route: PortalRoute) => void;
	onOpenComplaintPage: () => void;
}

export function PortalHeroSection({
	apiClient,
	onSelectSearchResult,
	onNavigate,
	onOpenComplaintPage
}: PortalHeroSectionProps) {
	const [slideIndex, setSlideIndex] = useState(0);
	const [searchQuery, setSearchQuery] = useState('');
	const [searchFocused, setSearchFocused] = useState(false);

	const searchInputRef = useRef<HTMLInputElement>(null);
	const mediaContainerRef = useRef<HTMLDivElement>(null);
	const mediaProgress = useSectionScrollProgress(mediaContainerRef, 1, 0);
	const parallaxY = computeParallaxOffset(mediaProgress, 12);

	const activeSlide = HERO_SLIDES[slideIndex]!;
	const trimmedSearchQuery = searchQuery.trim();
	const isSearchActive = trimmedSearchQuery.length >= MIN_ARTICLE_SEARCH_LENGTH;

	const liveArticlesQuery = useQuery({
		...listPublicArticlesQueryOptions(
			{ search: trimmedSearchQuery, page: 1, pageSize: ARTICLE_SEARCH_PAGE_SIZE },
			apiClient
		),
		enabled: isSearchActive
	});

	const searchResults = useMemo(() => {
		const staticResults = searchPortalItems(
			searchQuery,
			PUBLIC_SERVICES,
			[],
			PPID_DOCUMENTS,
			UMKM_PRODUCTS,
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			OPD_DIRECTORY,
			JDIH_REGULATIONS,
			LPSE_TENDERS,
			OPEN_DATASETS,
			APBD_SECTORS,
			PORTAL_EVENTS
		);
		if (!isSearchActive) {
			return staticResults;
		}
		const articleResults: PortalSearchResult[] = (liveArticlesQuery.data?.items ?? []).map(
			(article) => {
				const meta = derivePublicArticlePresentation(article);
				return {
					id: article.slug,
					type: 'Berita',
					title: article.title,
					meta: `${meta.categoryLabel} · ${meta.dateLabel}`,
					targetRoute: '/berita'
				};
			}
		);
		if (articleResults.length === 0) {
			return staticResults;
		}
		return [
			...staticResults.slice(0, Math.max(0, MAX_HERO_SEARCH_RESULTS - articleResults.length)),
			...articleResults
		];
	}, [searchQuery, isSearchActive, liveArticlesQuery.data?.items]);

	const handlePrevSlide = () => {
		setSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
	};

	const handleNextSlide = () => {
		setSlideIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
	};

	const handlePopularTagClick = (query: string) => {
		setSearchQuery(query);
		setSearchFocused(true);
		searchInputRef.current?.focus();
	};

	const showResultsDropdown =
		searchFocused && trimmedSearchQuery.length >= MIN_ARTICLE_SEARCH_LENGTH;

	return (
		<section id="portal-top" className="relative border-b border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="hero-enter order-2 flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-8 lg:order-1 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-10">
						<div className="flex flex-col gap-4">
							<p className="text-portal-muted font-mono text-xs">
								Pencarian Tugas Warga · Layanan, APBD, JDIH, LPSE &amp; PPID
							</p>

							<div className="relative">
								<label htmlFor="portal-global-search" className="sr-only">
									Cari layanan publik, pajak kendaraan, PPDB SMA, APBD, Perda JDIH, LPSE, atau
									pengaduan
								</label>
								<div className="bg-portal-elevated focus-within:border-portal-accent flex items-center border border-white/20 transition-colors">
									<RiSearchLine
										className="text-portal-muted ml-3.5 h-4 w-4 shrink-0"
										aria-hidden="true"
									/>
									<input
										ref={searchInputRef}
										id="portal-global-search"
										type="search"
										value={searchQuery}
										onFocus={() => setSearchFocused(true)}
										onBlur={() => {
											window.setTimeout(() => setSearchFocused(false), 180);
										}}
										onChange={(event) => setSearchQuery(event.target.value)}
										placeholder="Cari pajak kendaraan, PPDB SMA, APBD, Perda, atau OSS..."
										className="text-portal-fg placeholder:text-portal-subtle h-11 w-full bg-transparent px-3 text-sm focus:outline-none"
									/>
									{searchQuery && (
										<button
											type="button"
											aria-label="Hapus kata kunci pencarian"
											onClick={() => setSearchQuery('')}
											className="text-portal-muted hover:text-portal-fg inline-flex h-11 w-10 cursor-pointer items-center justify-center"
										>
											<RiCloseLine className="h-4 w-4" aria-hidden="true" />
										</button>
									)}
								</div>

								{showResultsDropdown && (
									<div
										role="region"
										aria-label="Hasil pencarian portal"
										data-testid="portal-search-results"
										className="bg-portal-surface-hover absolute right-0 left-0 z-30 mt-1 border border-white/15 shadow-2xl"
									>
										{searchResults.length > 0 ? (
											<ul className="max-h-80 divide-y divide-white/10 overflow-y-auto">
												{searchResults.map((item) => (
													<li key={`${item.type}-${item.id}`}>
														<button
															type="button"
															onMouseDown={(event) => {
																event.preventDefault();
																onSelectSearchResult(item);
																setSearchFocused(false);
															}}
															className="hover:bg-portal-elevated flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-3 text-left transition-colors"
														>
															<div className="min-w-0 space-y-1">
																<p className="text-portal-fg truncate text-sm font-medium">
																	{item.title}
																</p>
																<p className="text-portal-muted font-mono text-xs">
																	<span className="text-portal-accent">{item.type}</span>
																	<span aria-hidden="true"> · </span>
																	<span>{item.meta}</span>
																</p>
															</div>
															<RiArrowRightUpLine
																className="text-portal-muted mt-1 h-4 w-4 shrink-0"
																aria-hidden="true"
															/>
														</button>
													</li>
												))}
											</ul>
										) : (
											<div className="text-portal-muted px-4 py-4 text-xs">
												Tidak ditemukan data untuk &ldquo;{searchQuery}&rdquo;. Coba kata kunci
												seperti Pajak Kendaraan, PPDB, OSS, APBD, Perda, atau SP4N.
											</div>
										)}
									</div>
								)}
							</div>

							<div className="space-y-2">
								<p className="text-portal-subtle font-mono text-[11px]">Pencarian populer warga:</p>
								<div className="flex flex-wrap gap-1.5">
									{POPULAR_SEARCH_TAGS.map((tag) => (
										<button
											key={tag.label}
											type="button"
											onClick={() => handlePopularTagClick(tag.query)}
											className="bg-portal-elevated text-portal-fg-secondary hover:border-portal-accent hover:text-portal-fg h-8 shrink-0 cursor-pointer border border-white/15 px-2.5 text-xs font-medium whitespace-nowrap transition-colors"
										>
											{tag.label}
										</button>
									))}
								</div>
							</div>

							<div className="flex flex-wrap items-center gap-3 pt-1">
								<button
									type="button"
									onClick={() => onNavigate('/layanan')}
									className="bg-portal-fg text-portal-bg hover:bg-portal-accent focus-visible:outline-portal-accent inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 px-5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<span>Layanan Berbasis Kebutuhan</span>
									<RiArrowRightDownLine className="h-4 w-4" aria-hidden="true" />
								</button>

								<button
									type="button"
									onClick={onOpenComplaintPage}
									className="border-portal-accent/50 bg-portal-elevated text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg focus-visible:outline-portal-accent inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 border px-5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<span>Laporkan Masalah</span>
									<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
								</button>
							</div>
						</div>

						<div className="max-w-md space-y-2.5 border-t border-white/10 pt-5">
							<p className="text-portal-fg text-[14px] leading-relaxed">
								Disusun berdasarkan kebutuhan hidup warga, bukan struktur dinas.{' '}
								<span className="text-portal-muted">
									Setiap layanan menampilkan 6 standar wajib (syarat, prosedur, waktu, biaya, produk
									layanan, dan kanal pengaduan) langsung dalam halaman web terbuka.
								</span>
							</p>
						</div>
					</div>

					<div className="hero-enter-delay-1 order-1 flex flex-col justify-end border-b border-white/10 px-6 py-9 lg:order-2 lg:col-span-7 lg:border-b-0 lg:px-12 lg:py-10">
						<p className="text-portal-muted mb-4 font-mono text-xs">
							Pemprov Sulawesi Tengah · MPP Palu 08:00–16:00 WITA · Darurat 112 · WTP BPK RI 11×
						</p>
						<h1 className="font-display text-[clamp(2.35rem,4.3vw,4.05rem)] leading-[0.98] font-bold tracking-[-0.035em] [text-wrap:balance]">
							<span className="text-portal-subtle">
								Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu.{' '}
							</span>
							<span className="text-portal-fg">
								Jelas aturannya, terbuka biayanya, tanpa salah dinas.
							</span>
						</h1>
					</div>
				</div>

				<div className="relative border-t border-white/10">
					<div
						aria-hidden="true"
						className="bg-portal-bg pointer-events-none absolute top-0 left-[41.6667%] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center font-mono text-base font-light text-white/50 select-none lg:flex"
					>
						+
					</div>
				</div>

				<div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
					<div className="hero-enter-delay-2 flex flex-col justify-between gap-7 border-b border-white/10 px-6 py-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-8">
						<dl className="grid grid-cols-3 gap-5">
							{PORTAL_METRICS.map((metric) => (
								<div key={metric.label} className="space-y-1">
									<dt className="sr-only">{metric.label}</dt>
									<dd className="font-display text-portal-fg text-2xl font-bold tracking-[-0.03em] tabular-nums sm:text-3xl">
										{metric.value}
									</dd>
									<p className="text-portal-muted text-xs leading-snug">{metric.label}</p>
								</div>
							))}
						</dl>

						<div className="border-t border-white/10 pt-5">
							<p className="text-portal-muted mb-3 text-xs font-medium">
								Terhubung dalam satu gerbang nasional &amp; provinsi
							</p>
							<ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
								{INTEGRATED_SYSTEMS.map((system) => (
									<li
										key={system}
										className="font-display text-portal-fg-secondary text-sm font-medium tracking-[-0.01em]"
									>
										{system}
									</li>
								))}
							</ul>
						</div>
					</div>

					<div
						ref={mediaContainerRef}
						className="hero-enter-delay-2 flex flex-col justify-between p-6 lg:col-span-7 lg:px-10 lg:py-7"
					>
						<div
							role="region"
							aria-roledescription="carousel"
							aria-label="Sorotan program prioritas daerah"
							className="group bg-portal-elevated relative aspect-[16/9] max-h-[360px] w-full overflow-hidden border border-white/10"
						>
							<div
								className="h-full w-full will-change-transform"
								style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
							>
								<ResilientImage
									key={activeSlide.id}
									src={activeSlide.image}
									alt={activeSlide.imageAlt}
									title={activeSlide.title}
									priority
									className="h-full w-full"
								/>
							</div>

							<div
								aria-hidden="true"
								className="from-portal-bg/92 via-portal-bg/45 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
							/>

							<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-5">
								<span
									data-testid="hero-slide-counter"
									className="bg-portal-bg/80 text-portal-fg px-2.5 py-1 font-mono text-xs tabular-nums backdrop-blur-sm"
								>
									{activeSlide.index}
								</span>
								<div className="flex items-center gap-1.5">
									<button
										type="button"
										aria-label="Slide sebelumnya"
										onClick={handlePrevSlide}
										className="bg-portal-bg/80 text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 backdrop-blur-sm transition-colors"
									>
										<RiArrowLeftSLine className="h-4 w-4" aria-hidden="true" />
									</button>
									<button
										type="button"
										aria-label="Slide berikutnya"
										onClick={handleNextSlide}
										className="bg-portal-bg/80 text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 backdrop-blur-sm transition-colors"
									>
										<RiArrowRightSLine className="h-4 w-4" aria-hidden="true" />
									</button>
								</div>
							</div>

							<div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:flex-nowrap sm:items-end sm:p-6">
								<div className="min-w-0 flex-1 space-y-1">
									<p className="text-portal-fg-secondary font-mono text-xs">{activeSlide.kicker}</p>
									<p className="font-display text-portal-fg text-base leading-snug font-semibold sm:text-lg">
										{activeSlide.title}
									</p>
								</div>

								<button
									type="button"
									onClick={() => onNavigate(activeSlide.targetRoute)}
									className="bg-portal-bg/85 text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg focus-visible:outline-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/25 px-4 text-xs font-semibold whitespace-nowrap backdrop-blur-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<span>{activeSlide.ctaLabel}</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
