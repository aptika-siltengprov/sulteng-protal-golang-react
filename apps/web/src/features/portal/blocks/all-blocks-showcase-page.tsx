import { RiArrowRightUpLine, RiShuffleLine, RiStackLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterBlockCatalog } from '../model.page-blocks';
import {
	type BlockNewsArticleItem,
	getAllShowcaseBlocks,
	type MediaGalleryBlock,
	PAGE_BLOCK_CATALOG,
	type PageBlockCategory,
	type PageBlockType
} from '../model.page-blocks-data';
import type { PortalRoute } from '../model.types';
import { PortalPageHero } from '../portal-page-hero';
import { BlockArticleReaderModal, BlockGalleryLightboxModal } from './dynamic-page-block-renderer';
import { ShowcaseBlockItem } from './showcase-block-item';
import { ShowcaseFilterBar } from './showcase-filter-bar';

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
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Acak Halaman Dinamis</span>
						</button>

						<button
							type="button"
							onClick={() => onNavigate('/halaman')}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							<RiStackLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
							<span className="tabular-nums">
								Buka Halaman Dinamis ({activeDynamicBlockCount} Blok)
							</span>
							<RiArrowRightUpLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			<ShowcaseFilterBar
				activeCategory={activeCategory}
				query={query}
				visibleMeta={visibleShowcase.map((item) => item.meta)}
				onCategoryChange={setActiveCategory}
				onQueryChange={setQuery}
			/>

			{visibleShowcase.length === 0 ? (
				<section className="bg-portal-bg border-b border-white/10">
					<div className="mx-auto max-w-[1440px] px-6 py-16 text-center lg:px-10">
						<p className="font-display text-portal-fg text-lg font-bold">
							Tidak ada blok yang cocok dengan pencarian &ldquo;{query}&rdquo;
						</p>
						<p className="text-portal-muted mt-2 text-sm">
							Atur ulang filter kategori atau bersihkan kata kunci untuk melihat seluruh{' '}
							{totalBlockCount} blok.
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveCategory('Semua Blok');
								setQuery('');
							}}
							className="bg-portal-elevated text-portal-fg hover:border-portal-accent mt-5 inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-semibold transition-colors"
						>
							Tampilkan Semua {totalBlockCount} Blok
						</button>
					</div>
				</section>
			) : (
				<div data-testid="showcase-blocks-list">
					{visibleShowcase.map(({ meta, block, sourceTopicLabel }) => (
						<ShowcaseBlockItem
							key={meta.type}
							meta={meta}
							block={block}
							sourceTopicLabel={sourceTopicLabel}
							totalBlockCount={totalBlockCount}
							isAdded={recentlyAdded === meta.type}
							onAddBlock={handleAddBlock}
							onNavigate={onNavigate}
							onOpenLightbox={setLightboxItem}
							onOpenArticle={setActiveArticle}
						/>
					))}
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
