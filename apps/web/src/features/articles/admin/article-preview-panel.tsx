import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useMemo, useState } from 'react';
import { PortalPreviewPanel } from '@/components/common/portal-preview-panel';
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

function isKnownArticleBlock(block: EditableArticleBlock): block is ArticleBlock {
	return isEditorialBlock(block) || isMediaBlock(block) || isDataBlock(block);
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

	return (
		<PortalPreviewPanel
			testId="article-preview-panel"
			expandedTitle="Expanded article preview"
			className={className}
		>
			<article>
				<ArticleDetailHero
					article={article}
					tags={tags}
					copiedUrl={copiedUrl}
					onNavigateHome={() => {}}
					onNavigateNews={() => {}}
					onCopyLink={handleCopyLink}
					onOpenHeroLightbox={() => setLightboxImageId(`hero-${article.id}`)}
				/>

				<div className="border-b border-white/10">
					<div className="mx-auto max-w-[1440px]">
						<div className="grid grid-cols-1 lg:grid-cols-12">
							<div className="border-b border-white/10 px-6 py-12 lg:col-span-8 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
								{blocks.length > 0 ? (
									<ArticleBlockRenderer
										blocks={blocks}
										embeddedEvents={embeddedEvents}
										onOpenLightbox={(imgId) => setLightboxImageId(imgId)}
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
								onScrollToSection={handleScrollToSection}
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
					onSelectImageId={setLightboxImageId}
				/>
			</article>
		</PortalPreviewPanel>
	);
}
