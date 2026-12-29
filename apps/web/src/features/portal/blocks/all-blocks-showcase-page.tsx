import { useMemo, useState } from 'react';
import {
	RiArrowRightUpLine,
	RiCheckLine,
	RiStackLine,
	RiAddLine,
	RiSearchLine,
	RiShuffleLine
} from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import {
	BlockNewsArticleItem,
	getAllShowcaseBlocks,
	MediaGalleryBlock,
	PAGE_BLOCK_CATALOG,
	PAGE_BLOCK_CATEGORIES,
	PageBlockCategory,
	PageBlockType
} from '../model.page-blocks-data';
import { filterBlockCatalog } from '../model.page-blocks';
import { PortalPageHero } from '../portal-page-hero';
import {
	BlockArticleReaderModal,
	BlockGalleryLightboxModal,
	renderSinglePageBlock
} from './dynamic-page-block-renderer';

interface AllBlocksShowcasePageProps {
	activeDynamicBlockCount: number;
	onNavigate: (route: PortalRoute) => void;
	onAddBlockToDynamicPage: (type: PageBlockType) => void;
	onRandomizeAndOpenDynamicPage: () => void;
}

export function AllBlocksShowcasePage({
	activeDynamicBlockCount,
	onNavigate,
	onAddBlockToDynamicPage,
	onRandomizeAndOpenDynamicPage
}: AllBlocksShowcasePageProps) {
	const [activeCategory, setActiveCategory] = useState<PageBlockCategory>('Semua Blok');
	const [query, setQuery] = useState('');
	const [recentlyAdded, setRecentlyAdded] = useState<PageBlockType | null>(null);
	const [lightboxItem, setLightboxItem] = useState<MediaGalleryBlock['items'][number] | null>(null);
	const [activeArticle, setActiveArticle] = useState<BlockNewsArticleItem | null>(null);

	const totalBlockCount = PAGE_BLOCK_CATALOG.length;
	const allShowcase = useMemo(() => getAllShowcaseBlocks(), []);

	const filteredEntries = useMemo(
		() => filterBlockCatalog(activeCategory, query),
		[activeCategory, query]
	);

	const visibleShowcase = useMemo(() => {
		const allowed = new Set(filteredEntries.map((entry) => entry.type));
		return allShowcase.filter((item) => allowed.has(item.meta.type));
	}, [allShowcase, filteredEntries]);

	const handleAddBlock = (type: PageBlockType) => {
		onAddBlockToDynamicPage(type);
		setRecentlyAdded(type);
		window.setTimeout(() => {
			setRecentlyAdded((curr) => (curr === type ? null : curr));
		}, 2400);
	};

	return (
		<div data-testid="all-blocks-showcase-page">
			<PortalPageHero
				indexLabel="Halaman 07 · Katalog Semua Blok"
				breadcrumbLabel="Semua Blok"
				eyebrow={`Sistem Blok Halaman Dinamis · ${totalBlockCount} Modul Siap Susun`}
				mutedHeadline="Seluruh blok halaman informatif dalam satu katalog."
				primaryHeadline="Tinjau setiap modul penuh dan campurkan menjadi halaman dinamis."
				description="Setiap blok mengikuti bahasa desain arsitektural portal Sulawesi Tengah — mencakup pembuka, paragraf teks murni, berita terbaru & populer, profil tim, hingga data terbuka."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={onRandomizeAndOpenDynamicPage}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Acak Halaman Dinamis</span>
						</button>

						<button
							type="button"
							onClick={() => onNavigate('/halaman')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
						>
							<RiStackLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
							<span className="tabular-nums">
								Buka Halaman Dinamis ({activeDynamicBlockCount} Blok)
							</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			{/* Filter & Quick Index Bar */}
			<section
				aria-label="Filter dan indeks blok"
				className="border-b border-white/10 bg-[#0E0E11]"
			>
				<div className="mx-auto max-w-[1440px] px-6 py-5 lg:px-10">
					<div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
						<div
							role="tablist"
							aria-label="Filter kategori blok"
							className="flex flex-wrap items-center gap-1.5"
						>
							{PAGE_BLOCK_CATEGORIES.map((category) => {
								const isActive = activeCategory === category;
								const count = filterBlockCatalog(category).length;
								return (
									<button
										key={category}
										type="button"
										role="tab"
										aria-selected={isActive}
										onClick={() => setActiveCategory(category)}
										className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 border px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'border-[#FF4D24] bg-[#FF4D24] font-semibold text-[#0B0B0C]'
												: 'border-white/10 bg-[#0B0B0C] text-[#A1A1AA] hover:border-white/30 hover:text-[#F4F4F0]'
										}`}
									>
										<span>{category}</span>
										<span
											className={`font-mono text-[11px] tabular-nums ${
												isActive ? 'text-[#0B0B0C]/80' : 'text-[#71717A]'
											}`}
										>
											{count}
										</span>
									</button>
								);
							})}
						</div>

						<div className="relative w-full lg:w-72">
							<RiSearchLine
								className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8E8E95]"
								aria-hidden="true"
							/>
							<label htmlFor="block-catalog-search" className="sr-only">
								Cari nama atau jenis blok
							</label>
							<input
								id="block-catalog-search"
								type="search"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder="Cari blok (mis. tabel, galeri, FAQ)..."
								className="h-9 w-full border border-white/15 bg-[#0B0B0C] pr-3 pl-10 text-xs text-[#F4F4F0] placeholder:text-[#71717A] focus:border-[#FF4D24] focus:outline-none"
							/>
						</div>
					</div>

					{/* Quick-jump block directory */}
					{visibleShowcase.length > 0 && (
						<div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto border-t border-white/10 pt-4">
							<span className="shrink-0 font-mono text-[11px] whitespace-nowrap text-[#71717A]">
								Lompat ke blok:
							</span>
							{visibleShowcase.map(({ meta }) => (
								<a
									key={meta.type}
									href={`#catalog-${meta.type}`}
									className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-white/10 bg-[#0B0B0C] px-2.5 font-mono text-[11px] whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#F4F4F0]"
								>
									<span className="text-[#FF4D24] tabular-nums">{meta.index}</span>
									<span>{meta.name}</span>
								</a>
							))}
						</div>
					)}
				</div>
			</section>

			{/* Live Showcase List of All Blocks */}
			{visibleShowcase.length === 0 ? (
				<section className="border-b border-white/10 bg-[#0B0B0C]">
					<div className="mx-auto max-w-[1440px] px-6 py-16 text-center lg:px-10">
						<p className="font-display text-lg font-bold text-[#F4F4F0]">
							Tidak ada blok yang cocok dengan pencarian &ldquo;{query}&rdquo;
						</p>
						<p className="mt-2 text-sm text-[#8E8E95]">
							Atur ulang filter kategori atau bersihkan kata kunci untuk melihat seluruh{' '}
							{totalBlockCount} blok.
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveCategory('Semua Blok');
								setQuery('');
							}}
							className="mt-5 inline-flex h-10 cursor-pointer items-center border border-white/15 bg-[#131316] px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24]"
						>
							Tampilkan Semua {totalBlockCount} Blok
						</button>
					</div>
				</section>
			) : (
				<div data-testid="showcase-blocks-list">
					{visibleShowcase.map(({ meta, block, sourceTopicLabel }) => {
						const isAdded = recentlyAdded === meta.type;
						return (
							<div
								key={meta.type}
								id={`catalog-${meta.type}`}
								data-showcase-block-type={meta.type}
								className="scroll-mt-20 border-b border-white/20"
							>
								{/* Specification bar for each block */}
								<div className="border-b border-white/10 bg-[#131316]">
									<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center lg:px-10">
										<div className="min-w-0 space-y-1">
											<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
												<span className="font-semibold text-[#FF4D24] tabular-nums">
													Blok {meta.index} / {totalBlockCount}
												</span>
												<span aria-hidden="true">·</span>
												<span className="text-[#F4F4F0]">{meta.category}</span>
												<span aria-hidden="true">·</span>
												<span>{meta.type}</span>
												<span aria-hidden="true">·</span>
												<span className="text-[#71717A]">Contoh: {sourceTopicLabel}</span>
											</div>
											<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
												<h2 className="font-display text-lg font-bold text-[#F4F4F0]">
													{meta.name}
												</h2>
												<p className="text-xs text-[#A1A1AA]">{meta.summary}</p>
											</div>
										</div>

										<div className="flex shrink-0 items-center gap-2">
											<button
												type="button"
												onClick={() => handleAddBlock(meta.type)}
												aria-label={`Tambahkan blok ${meta.name} ke halaman dinamis`}
												className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
													isAdded
														? 'bg-[#FF4D24] text-[#0B0B0C]'
														: 'border border-white/15 bg-[#0B0B0C] text-[#F4F4F0] hover:border-[#FF4D24] hover:text-[#FF4D24]'
												}`}
											>
												{isAdded ? (
													<>
														<RiCheckLine className="h-3.5 w-3.5" aria-hidden="true" />
														<span>Ditambahkan ke Halaman</span>
													</>
												) : (
													<>
														<RiAddLine className="h-3.5 w-3.5" aria-hidden="true" />
														<span>Tambahkan ke Halaman</span>
													</>
												)}
											</button>

											{isAdded && (
												<button
													type="button"
													onClick={() => onNavigate('/halaman')}
													className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 bg-[#F4F4F0] px-3 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
												>
													<span>Lihat</span>
													<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
											)}
										</div>
									</div>
								</div>

								{/* Live full-width rendered block */}
								<div>
									{renderSinglePageBlock(
										block,
										onNavigate,
										(item) => setLightboxItem(item),
										'h2',
										(article) => setActiveArticle(article)
									)}
								</div>
							</div>
						);
					})}
				</div>
			)}

			<BlockGalleryLightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />

			<BlockArticleReaderModal
				article={activeArticle}
				onClose={() => setActiveArticle(null)}
				onNavigateArchive={() => onNavigate('/berita')}
			/>
		</div>
	);
}
