import {
	RiCloseLine,
	RiComputerLine,
	RiFullscreenLine,
	RiMacbookLine,
	RiSmartphoneLine,
	RiTabletLine
} from '@remixicon/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
	buildArticleLightboxImages,
	extractArticleOutline,
	getArticleBlockStats,
	type ArticleBlock,
	type ArticleMediaImage
} from '../model.blocks';
import {
	isDataBlock,
	isEditorialBlock,
	isMediaBlock,
	type ArticleFormInput,
	type EditableArticleBlock
} from '../model';
import type { PortalEvent } from '@/features/events';
import { computeArticleReadTime } from '../model.public';
import { ArticleBlockRenderer } from '../public/article-block-renderer';
import { ArticleDetailHero, type ArticleHeroArticle } from '../public/article-detail-hero';
import { ArticleDetailSidebar } from '../public/article-detail-sidebar';
import { ArticleLightboxModal } from '../public/article-lightbox-modal';

const PREVIEW_SCREEN_PRESETS = [
	{ id: 'sm', label: 'Phone', width: 640, icon: RiSmartphoneLine },
	{ id: 'md', label: 'Tablet', width: 768, icon: RiTabletLine },
	{ id: 'lg', label: 'Laptop', width: 1024, icon: RiMacbookLine },
	{ id: 'xl', label: 'Desktop', width: 1280, icon: RiComputerLine }
] as const;

type PreviewScreenPresetId = (typeof PREVIEW_SCREEN_PRESETS)[number]['id'];
type PreviewScreenPreset = (typeof PREVIEW_SCREEN_PRESETS)[number];

function isKnownArticleBlock(block: EditableArticleBlock): block is ArticleBlock {
	return isEditorialBlock(block) || isMediaBlock(block) || isDataBlock(block);
}

interface PreviewSurfaceProps {
	activePreset: PreviewScreenPreset;
	onSelectPreset: (id: PreviewScreenPresetId) => void;
	article: ArticleHeroArticle;
	tags?: ArticlePreviewTag[];
	blocks: ArticleBlock[];
	outline: ReturnType<typeof extractArticleOutline>;
	stats: ReturnType<typeof getArticleBlockStats>;
	embeddedEvents?: readonly PortalEvent[];
	lightboxImages: ArticleMediaImage[];
	lightboxImageId: string | null;
	onSelectLightboxImageId: (id: string | null) => void;
	copiedUrl: boolean;
	onCopyLink: () => void;
	onScrollToSection: (sectionId: string) => void;
	isExpanded: boolean;
	onToggleExpand: () => void;
}

function PreviewSurface({
	activePreset,
	onSelectPreset,
	article,
	tags,
	blocks,
	outline,
	stats,
	embeddedEvents,
	lightboxImages,
	lightboxImageId,
	onSelectLightboxImageId,
	copiedUrl,
	onCopyLink,
	onScrollToSection,
	isExpanded,
	onToggleExpand
}: PreviewSurfaceProps) {
	const [containerWidth, setContainerWidth] = useState(0);
	const [contentHeight, setContentHeight] = useState(0);
	const viewportRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const viewportEl = viewportRef.current;
		const contentEl = contentRef.current;
		if (!viewportEl || !contentEl || typeof ResizeObserver === 'undefined') {
			return;
		}
		const updateMeasurements = () => {
			setContainerWidth(viewportEl.clientWidth);
			setContentHeight(contentEl.scrollHeight);
		};
		updateMeasurements();
		const observer = new ResizeObserver(updateMeasurements);
		observer.observe(viewportEl);
		observer.observe(contentEl);
		return () => observer.disconnect();
	}, []);

	const scale = containerWidth > 0 ? Math.min(1, containerWidth / activePreset.width) : 1;
	const isScaled = scale < 1;

	return (
		<>
			<div className="bg-background text-foreground flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
				<div className="flex items-center gap-2">
					<span className="text-xs font-semibold">Preview</span>
					<span className="text-muted-foreground text-xs tabular-nums">
						{activePreset.width}px · {Math.round(scale * 100)}%
					</span>
				</div>
				<div className="flex items-center gap-1.5">
					<div
						role="group"
						aria-label="Preview screen size"
						className="bg-muted inline-flex items-center rounded-md p-0.5"
					>
						{PREVIEW_SCREEN_PRESETS.map((preset) => {
							const isActive = preset.id === activePreset.id;
							const Icon = preset.icon;
							return (
								<Button
									key={preset.id}
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={preset.label}
									aria-pressed={isActive}
									title={`${preset.label} (${preset.width}px)`}
									onClick={() => onSelectPreset(preset.id)}
									className={cn(
										'h-6 w-7',
										isActive && 'bg-background text-foreground hover:bg-background shadow-xs'
									)}
								>
									<Icon className="size-3.5" aria-hidden="true" />
								</Button>
							);
						})}
					</div>
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={isExpanded ? 'Close expanded preview' : 'Expand preview'}
						title={isExpanded ? 'Close expanded preview' : 'Expand preview'}
						onClick={onToggleExpand}
						className="h-7 w-7"
					>
						{isExpanded ? (
							<RiCloseLine className="size-4" aria-hidden="true" />
						) : (
							<RiFullscreenLine className="size-3.5" aria-hidden="true" />
						)}
					</Button>
				</div>
			</div>

			<div ref={viewportRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
				<div
					className="mx-auto overflow-hidden"
					style={{
						width: isScaled ? Math.round(activePreset.width * scale) : '100%',
						maxWidth: activePreset.width,
						height: isScaled && contentHeight > 0 ? Math.round(contentHeight * scale) : undefined
					}}
				>
					<article
						ref={contentRef}
						className="bg-portal-bg origin-top-left"
						style={{
							width: isScaled ? activePreset.width : '100%',
							transform: isScaled ? `scale(${scale})` : undefined
						}}
					>
						<ArticleDetailHero
							article={article}
							tags={tags}
							copiedUrl={copiedUrl}
							onNavigateHome={() => {}}
							onNavigateNews={() => {}}
							onCopyLink={onCopyLink}
							onOpenHeroLightbox={() => onSelectLightboxImageId(`hero-${article.id}`)}
						/>

						<div className="border-b border-white/10">
							<div className="mx-auto max-w-[1440px]">
								<div className="grid grid-cols-1 lg:grid-cols-12">
									<div className="border-b border-white/10 px-6 py-12 lg:col-span-8 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
										{blocks.length > 0 ? (
											<ArticleBlockRenderer
												blocks={blocks}
												embeddedEvents={embeddedEvents}
												onOpenLightbox={(imgId) => onSelectLightboxImageId(imgId)}
											/>
										) : (
											<p className="text-portal-muted text-sm">
												Belum ada blok artikel untuk dipratinjau.
											</p>
										)}
									</div>

									<ArticleDetailSidebar
										article={article}
										outline={outline}
										stats={stats}
										relatedArticles={[]}
										onScrollToSection={onScrollToSection}
										onRequestPpidCopy={() => {}}
										onOpenArticle={() => {}}
									/>
								</div>
							</div>
						</div>

						<ArticleLightboxModal
							key={article.id}
							images={lightboxImages}
							activeImageId={lightboxImageId}
							onSelectImageId={onSelectLightboxImageId}
						/>
					</article>
				</div>
			</div>
		</>
	);
}

export interface ArticlePreviewTag {
	id: string;
	name: string;
	slug: string;
}

export interface ArticlePreviewPanelProps {
	values: ArticleFormInput;
	categoryLabel?: string;
	tags?: ArticlePreviewTag[];
	embeddedEvents?: readonly PortalEvent[];
	className?: string;
}

export function ArticlePreviewPanel({
	values,
	categoryLabel,
	tags,
	embeddedEvents,
	className
}: ArticlePreviewPanelProps) {
	const [copiedUrl, setCopiedUrl] = useState(false);
	const [lightboxImageId, setLightboxImageId] = useState<string | null>(null);
	const [screenPreset, setScreenPreset] = useState<PreviewScreenPresetId>('sm');
	const [isExpanded, setIsExpanded] = useState(false);

	const activePreset =
		PREVIEW_SCREEN_PRESETS.find((preset) => preset.id === screenPreset) ??
		PREVIEW_SCREEN_PRESETS[0];

	const previewId = values.slug.trim() || 'preview';
	const publishingUnit = values.publishingUnit.trim() || 'Diskominfo Sulawesi Tengah';

	const blocks = useMemo(() => values.blocks.filter(isKnownArticleBlock), [values.blocks]);
	const outline = useMemo(() => extractArticleOutline(blocks), [blocks]);
	const stats = useMemo(() => getArticleBlockStats(blocks), [blocks]);

	const article = useMemo<ArticleHeroArticle>(
		() => ({
			id: previewId,
			title: values.title.trim() || 'Artikel tanpa judul',
			category: categoryLabel?.trim() || 'Berita',
			date: format(new Date(), 'd MMMM yyyy', { locale: id }),
			readTime: computeArticleReadTime({ blocks }),
			author: publishingUnit,
			excerpt: values.excerpt.trim(),
			body: [],
			image: values.coverImageUrl.trim() || undefined,
			imageAlt: values.coverImageAlt.trim() || undefined,
			featured: values.featured
		}),
		[
			blocks,
			categoryLabel,
			previewId,
			publishingUnit,
			values.coverImageAlt,
			values.coverImageUrl,
			values.excerpt,
			values.featured,
			values.title
		]
	);

	const lightboxImages = useMemo<ArticleMediaImage[]>(
		() =>
			buildArticleLightboxImages(
				{
					id: article.id,
					title: article.title,
					image: article.image,
					imageAlt: article.imageAlt,
					excerpt: article.excerpt,
					author: article.author
				},
				blocks
			),
		[article, blocks]
	);

	const handleCopyLink = () => {
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 1800);
	};

	const handleScrollToSection = (sectionId: string) => {
		document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const surfaceProps = {
		activePreset,
		onSelectPreset: setScreenPreset,
		article,
		tags,
		blocks,
		outline,
		stats,
		embeddedEvents,
		lightboxImages,
		lightboxImageId,
		onSelectLightboxImageId: setLightboxImageId,
		copiedUrl,
		onCopyLink: handleCopyLink,
		onScrollToSection: handleScrollToSection
	};

	return (
		<>
			<div
				data-testid="article-preview-panel"
				data-portal-preview="true"
				data-preview-preset={activePreset.id}
				className={cn(
					'portal-theme bg-portal-bg flex min-h-0 flex-col overflow-hidden rounded-lg border',
					className
				)}
			>
				{!isExpanded ? (
					<PreviewSurface
						{...surfaceProps}
						isExpanded={false}
						onToggleExpand={() => setIsExpanded(true)}
					/>
				) : null}
			</div>

			<Dialog open={isExpanded} onOpenChange={setIsExpanded}>
				<DialogContent
					showCloseButton={false}
					data-portal-preview="true"
					data-preview-preset={activePreset.id}
					className="portal-theme bg-portal-bg flex h-[90vh] w-[90vw] max-w-[90vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[90vw]"
				>
					<DialogTitle className="sr-only">Expanded article preview</DialogTitle>
					<PreviewSurface
						{...surfaceProps}
						isExpanded
						onToggleExpand={() => setIsExpanded(false)}
					/>
				</DialogContent>
			</Dialog>
		</>
	);
}
