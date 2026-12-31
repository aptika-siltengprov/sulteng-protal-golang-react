import { useMemo, useState } from 'react';
import {
	collectArticleLightboxImages,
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
import type { NewsArticle } from '../model.public';
import { ArticleBlockRenderer } from '../public/article-block-renderer';
import { ArticleDetailHero } from '../public/article-detail-hero';
import { ArticleDetailSidebar } from '../public/article-detail-sidebar';
import { ArticleLightboxModal } from '../public/article-lightbox-modal';

function isKnownArticleBlock(block: EditableArticleBlock): block is ArticleBlock {
	return isEditorialBlock(block) || isMediaBlock(block) || isDataBlock(block);
}

export interface ArticlePreviewPanelProps {
	values: ArticleFormInput;
	categoryLabel?: string;
}

export function ArticlePreviewPanel({ values, categoryLabel }: ArticlePreviewPanelProps) {
	const [copiedUrl, setCopiedUrl] = useState(false);
	const [lightboxImageId, setLightboxImageId] = useState<string | null>(null);

	const previewId = values.slug.trim() || 'preview';
	const publishingUnit = values.publishingUnit.trim() || 'Diskominfo Sulawesi Tengah';

	const blocks = useMemo(() => values.blocks.filter(isKnownArticleBlock), [values.blocks]);
	const outline = useMemo(() => extractArticleOutline(blocks), [blocks]);
	const stats = useMemo(() => getArticleBlockStats(blocks), [blocks]);

	const article = useMemo<NewsArticle>(
		() => ({
			id: previewId,
			title: values.title.trim() || 'Artikel tanpa judul',
			category:
				categoryLabel === 'Pelatihan' || categoryLabel === 'Pengumuman' ? categoryLabel : 'Berita',
			date: new Date().toLocaleDateString('id-ID', {
				day: 'numeric',
				month: 'long',
				year: 'numeric'
			}),
			readTime: `${Math.max(1, Math.ceil((blocks.length || 1) * 1.5))} mnt baca`,
			author: publishingUnit,
			excerpt: values.excerpt.trim(),
			body: values.body.trim() ? [values.body.trim()] : [],
			image: values.coverImageUrl.trim() || undefined,
			imageAlt: values.coverImageAlt.trim() || undefined,
			featured: values.featured
		}),
		[
			blocks.length,
			categoryLabel,
			previewId,
			publishingUnit,
			values.body,
			values.coverImageAlt,
			values.coverImageUrl,
			values.excerpt,
			values.featured,
			values.title
		]
	);

	const lightboxImages = useMemo<ArticleMediaImage[]>(() => {
		const blockImgs = collectArticleLightboxImages(blocks);
		if (article.image) {
			const heroImg: ArticleMediaImage = {
				id: `hero-${article.id}`,
				src: article.image,
				alt: article.imageAlt ?? article.title,
				title: article.title,
				orientation: 'landscape',
				aspectRatio: '16/9',
				figureLabel: 'Foto Utama · Lanskap 16:9',
				caption: article.imageAlt ?? article.excerpt,
				credit: article.author
			};
			return [heroImg, ...blockImgs];
		}
		return blockImgs;
	}, [article, blocks]);

	const handleCopyLink = () => {
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 1800);
	};

	const handleScrollToSection = (sectionId: string) => {
		document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	return (
		<div
			data-testid="article-preview-panel"
			data-portal-preview="true"
			className="portal-theme bg-portal-bg overflow-hidden rounded-lg border"
		>
			<article className="bg-portal-bg">
				<ArticleDetailHero
					article={article}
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
		</div>
	);
}
