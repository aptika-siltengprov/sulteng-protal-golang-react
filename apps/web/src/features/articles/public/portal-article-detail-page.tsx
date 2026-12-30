import { useMemo, useState } from 'react';
import { ARTICLE_BLOCKS_BY_ID } from '../model.blocks-mock';
import {
	collectArticleLightboxImages,
	extractArticleOutline,
	getArticleBlockStats,
	type ArticleBlock,
	type ArticleMediaImage
} from '../model.blocks';
import { NEWS_ARTICLES } from '../model.mock';
import type { NewsArticle } from '../model.public';
import type { PortalNavigateFn } from '@/components/portal';
import { ArticleBlockRenderer } from './article-block-renderer';
import { ArticleDetailHero } from './article-detail-hero';
import { ArticleDetailNav, ArticleNotFound } from './article-detail-nav';
import { ArticleDetailSidebar } from './article-detail-sidebar';
import { ArticleLightboxModal } from './article-lightbox-modal';

function resolveArticleBlocks(article: NewsArticle): ArticleBlock[] {
	const configured = article.blocks ?? ARTICLE_BLOCKS_BY_ID[article.id];
	if (configured && configured.length > 0) {
		return configured;
	}
	return [
		{
			id: `${article.id}-body`,
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: article.body
		}
	];
}

export interface PortalArticleDetailPageProps {
	slug: string;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
	organizerEmail?: string;
}

export function PortalArticleDetailPage({
	slug,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	organizerEmail
}: PortalArticleDetailPageProps) {
	const goToRequestForm = (requestType?: string) => {
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: requestType ? { type: requestType } : undefined
		});
	};
	const [copiedUrl, setCopiedUrl] = useState(false);
	const [lightboxImageId, setLightboxImageId] = useState<string | null>(null);

	const articleIndex = useMemo(
		() => NEWS_ARTICLES.findIndex((item) => item.id.toLowerCase() === slug.toLowerCase()),
		[slug]
	);
	const article = articleIndex >= 0 ? NEWS_ARTICLES[articleIndex] : null;

	const blocks = useMemo(() => (article ? resolveArticleBlocks(article) : []), [article]);
	const outline = useMemo(() => extractArticleOutline(blocks), [blocks]);
	const stats = useMemo(() => getArticleBlockStats(blocks), [blocks]);

	const lightboxImages = useMemo<ArticleMediaImage[]>(() => {
		if (!article) return [];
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

	const relatedArticles = useMemo(() => {
		if (!article) return NEWS_ARTICLES.slice(0, 3);
		return NEWS_ARTICLES.filter((item) => item.id !== article.id).slice(0, 4);
	}, [article]);

	const prevArticle = articleIndex > 0 ? (NEWS_ARTICLES[articleIndex - 1] ?? null) : null;
	const nextArticle =
		articleIndex >= 0 && articleIndex < NEWS_ARTICLES.length - 1
			? (NEWS_ARTICLES[articleIndex + 1] ?? null)
			: null;

	const handleCopyLink = () => {
		if (!article) return;
		const url = `${window.location.origin}/berita/${article.id}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).catch(() => {});
		}
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 2200);
	};

	const handleScrollToSection = (sectionId: string) => {
		document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	if (!article) {
		return (
			<ArticleNotFound
				slug={slug}
				suggestedArticles={NEWS_ARTICLES.slice(0, 3)}
				onNavigateNews={() => onNavigate('/berita')}
				onNavigateHome={() => onNavigate('/')}
				onOpenArticle={onOpenArticle}
			/>
		);
	}

	return (
		<article
			className="bg-portal-bg"
			data-testid="article-detail-page"
			data-article-id={article.id}
		>
			<ArticleDetailHero
				article={article}
				copiedUrl={copiedUrl}
				onNavigateHome={() => onNavigate('/')}
				onNavigateNews={() => onNavigate('/berita')}
				onCopyLink={handleCopyLink}
				onOpenHeroLightbox={() => setLightboxImageId(`hero-${article.id}`)}
			/>

			<div className="border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<div className="border-b border-white/10 px-6 py-12 lg:col-span-8 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
							<ArticleBlockRenderer
								blocks={blocks}
								onOpenLightbox={(imgId) => setLightboxImageId(imgId)}
								onOpenEvent={onOpenEvent}
								onNavigateEventsIndex={() => onNavigate('/acara')}
								organizerEmail={organizerEmail}
							/>
						</div>

						<ArticleDetailSidebar
							article={article}
							outline={outline}
							stats={stats}
							relatedArticles={relatedArticles}
							onScrollToSection={handleScrollToSection}
							onRequestPpidCopy={() => goToRequestForm('Permohonan Informasi PPID')}
							onOpenArticle={onOpenArticle}
						/>
					</div>
				</div>
			</div>

			<ArticleDetailNav
				prevArticle={prevArticle}
				nextArticle={nextArticle}
				onOpenArticle={onOpenArticle}
				onNavigateNews={() => onNavigate('/berita')}
			/>

			<ArticleLightboxModal
				key={article.id}
				images={lightboxImages}
				activeImageId={lightboxImageId}
				onSelectImageId={setLightboxImageId}
			/>
		</article>
	);
}
