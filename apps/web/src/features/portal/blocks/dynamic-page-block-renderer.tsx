import { useEffect, useState } from 'react';
import { RiCloseLine } from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import { BlockNewsArticleItem, MediaGalleryBlock, PageBlock } from '../model.page-blocks-data';
import { ResilientImage } from '../resilient-image';
import {
	AccordionFaqBlockView,
	CardGridBlockView,
	CtaBannerBlockView,
	DataTableBlockView,
	DocumentListBlockView,
	MetricStripBlockView,
	ProcessStepsBlockView
} from './page-block-data-and-guides';
import {
	BlockArticleReaderModal,
	NewsCompactWireBlockView,
	NewsEditorialGridBlockView,
	NewsFeaturedSplitBlockView,
	NewsPopularRankedBlockView,
	TeamDirectoryRosterBlockView,
	TeamPortraitGridBlockView,
	TextEditorialLeadBlockView,
	TextNumberedBriefBlockView,
	TextSidebarNotesBlockView,
	TextTwoColumnBlockView
} from './page-block-editorial-and-people';
import {
	HeroEditorialBlockView,
	HeroSplitBlockView,
	MediaGalleryBlockView,
	SplitFeatureBlockView,
	StatementQuoteBlockView
} from './page-block-hero-and-narrative';

export { BlockArticleReaderModal };

interface DynamicPageBlockRendererProps {
	blocks: readonly PageBlock[];
	onNavigateRoute: (route: PortalRoute) => void;
}

export function renderSinglePageBlock(
	block: PageBlock,
	onNavigateRoute: (route: PortalRoute) => void,
	onOpenLightbox: (item: MediaGalleryBlock['items'][number]) => void,
	headingAs: 'h1' | 'h2' = 'h1',
	onOpenArticle: (article: BlockNewsArticleItem) => void = () => onNavigateRoute('/berita')
) {
	switch (block.type) {
		case 'hero-split':
			return (
				<HeroSplitBlockView block={block} onNavigateRoute={onNavigateRoute} headingAs={headingAs} />
			);
		case 'hero-editorial':
			return (
				<HeroEditorialBlockView
					block={block}
					onNavigateRoute={onNavigateRoute}
					headingAs={headingAs}
				/>
			);
		case 'metric-strip':
			return <MetricStripBlockView block={block} />;
		case 'split-feature':
			return <SplitFeatureBlockView block={block} onNavigateRoute={onNavigateRoute} />;
		case 'card-grid':
			return <CardGridBlockView block={block} />;
		case 'process-steps':
			return <ProcessStepsBlockView block={block} />;
		case 'data-table':
			return <DataTableBlockView block={block} />;
		case 'accordion-faq':
			return <AccordionFaqBlockView block={block} />;
		case 'statement-quote':
			return <StatementQuoteBlockView block={block} />;
		case 'document-list':
			return <DocumentListBlockView block={block} />;
		case 'media-gallery':
			return <MediaGalleryBlockView block={block} onOpenLightbox={onOpenLightbox} />;
		case 'cta-banner':
			return <CtaBannerBlockView block={block} onNavigateRoute={onNavigateRoute} />;
		case 'text-editorial-lead':
			return <TextEditorialLeadBlockView block={block} />;
		case 'text-two-column':
			return <TextTwoColumnBlockView block={block} />;
		case 'text-sidebar-notes':
			return <TextSidebarNotesBlockView block={block} />;
		case 'text-numbered-brief':
			return <TextNumberedBriefBlockView block={block} />;
		case 'news-featured-split':
			return (
				<NewsFeaturedSplitBlockView
					block={block}
					onNavigateRoute={onNavigateRoute}
					onOpenArticle={onOpenArticle}
				/>
			);
		case 'news-editorial-grid':
			return (
				<NewsEditorialGridBlockView
					block={block}
					onNavigateRoute={onNavigateRoute}
					onOpenArticle={onOpenArticle}
				/>
			);
		case 'news-popular-ranked':
			return (
				<NewsPopularRankedBlockView
					block={block}
					onNavigateRoute={onNavigateRoute}
					onOpenArticle={onOpenArticle}
				/>
			);
		case 'news-compact-wire':
			return (
				<NewsCompactWireBlockView
					block={block}
					onNavigateRoute={onNavigateRoute}
					onOpenArticle={onOpenArticle}
				/>
			);
		case 'team-portrait-grid':
			return <TeamPortraitGridBlockView block={block} />;
		case 'team-directory-roster':
			return <TeamDirectoryRosterBlockView block={block} />;
		default:
			return null;
	}
}

export function BlockGalleryLightboxModal({
	item,
	onClose
}: {
	item: MediaGalleryBlock['items'][number] | null;
	onClose: () => void;
}) {
	useEffect(() => {
		if (!item) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onClose();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [item, onClose]);

	if (!item) return null;

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={`Pratinjau foto ${item.title}`}
			className="bg-portal-bg/92 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md sm:p-8"
			onClick={onClose}
		>
			<div
				className="bg-portal-surface w-full max-w-4xl border border-white/15"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
					<p className="text-portal-muted font-mono text-xs">
						<span className="text-portal-fg">{item.title}</span> · {item.credit}
					</p>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup pratinjau foto"
						className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 transition-colors"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="bg-portal-bg-deep aspect-[16/10] w-full">
					<ResilientImage
						src={item.src}
						alt={item.alt}
						title={item.title}
						className="h-full w-full"
					/>
				</div>

				<p className="text-portal-fg-secondary border-t border-white/10 px-5 py-4 text-xs leading-relaxed sm:text-sm">
					{item.caption}
				</p>
			</div>
		</div>
	);
}

/**
 * Pure block-driven page renderer ("only blocks").
 * Stacks any arbitrary sequence of PageBlock instances seamlessly with zero extra chrome.
 */
export function DynamicPageBlockRenderer({
	blocks,
	onNavigateRoute
}: DynamicPageBlockRendererProps) {
	const [lightboxItem, setLightboxItem] = useState<MediaGalleryBlock['items'][number] | null>(null);
	const [activeArticle, setActiveArticle] = useState<BlockNewsArticleItem | null>(null);

	const firstHeroIndex = blocks.findIndex(
		(block) => block.type === 'hero-split' || block.type === 'hero-editorial'
	);

	return (
		<div data-testid="dynamic-page-blocks-canvas">
			{blocks.map((block, index) => (
				<div key={block.id}>
					{renderSinglePageBlock(
						block,
						onNavigateRoute,
						(item) => setLightboxItem(item),
						index === firstHeroIndex ? 'h1' : 'h2',
						(article) => setActiveArticle(article)
					)}
				</div>
			))}

			<BlockGalleryLightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />

			<BlockArticleReaderModal
				article={activeArticle}
				onClose={() => setActiveArticle(null)}
				onNavigateArchive={() => onNavigateRoute('/berita')}
			/>
		</div>
	);
}
