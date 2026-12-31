import { useMemo, useState } from 'react';
import {
	collectArticleLightboxImages,
	extractArticleOutline,
	getArticleBlockStats,
	type ArticleBlock,
	type ArticleMediaImage
} from '../model.blocks';
import { derivePublicArticlePresentation, type NewsArticle } from '../model.public';
import type { PortalArticle, PublicArticleDetailResponse } from '../queries';
import type { PortalNavigateFn } from '@/components/portal';
import { ArticleBlockRenderer } from './article-block-renderer';
import { ArticleDetailHero } from './article-detail-hero';
import { ArticleDetailNav, ArticleNotFound } from './article-detail-nav';
import { ArticleDetailSidebar, type ArticleSummaryItem } from './article-detail-sidebar';
import { ArticleLightboxModal } from './article-lightbox-modal';

function toSummaryItem(article: PortalArticle): ArticleSummaryItem {
	const presentation = derivePublicArticlePresentation(article);
	return {
		slug: article.slug,
		title: article.title,
		category: presentation.categoryLabel,
		date: presentation.dateLabel
	};
}

function toHeroArticleView(article: PublicArticleDetailResponse): NewsArticle {
	const presentation = derivePublicArticlePresentation(article);
	return {
		id: article.slug,
		title: article.title,
		category: (presentation.categoryLabel === 'Pelatihan' ||
		presentation.categoryLabel === 'Pengumuman'
			? presentation.categoryLabel
			: 'Berita') as NewsArticle['category'],
		date: presentation.dateLabel,
		readTime: presentation.readTimeLabel,
		author: presentation.authorLabel,
		excerpt: article.excerpt ?? '',
		body: [],
		image: article.coverImageUrl ?? undefined,
		imageAlt: article.coverImageAlt ?? undefined,
		featured: article.featured
	};
}

export interface PortalArticleDetailPageProps {
	slug: string;
	article: PublicArticleDetailResponse | null;
	suggestedArticles?: readonly PortalArticle[];
	isNotFound?: boolean;
	isLoading?: boolean;
	isError?: boolean;
	onRetry?: () => void;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleSlug: string) => void;
	onOpenEvent: (eventSlug: string) => void;
	onOpenTag?: (tagSlug: string) => void;
	organizerEmail?: string;
}

export function PortalArticleDetailPage({
	slug,
	article,
	suggestedArticles = [],
	isNotFound = false,
	isLoading = false,
	isError = false,
	onRetry,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	onOpenTag,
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

	const blocks = useMemo<ArticleBlock[]>(
		() => (article ? (article.blocks as ArticleBlock[]) : []),
		[article]
	);
	const hasBlocks = blocks.length > 0;
	const legacyBodyHtml = article?.body?.trim() || '';
	const showLegacyFallback = !hasBlocks && legacyBodyHtml.length > 0;

	const outline = useMemo(
		() => (hasBlocks ? extractArticleOutline(blocks) : []),
		[blocks, hasBlocks]
	);
	const stats = useMemo(() => getArticleBlockStats(blocks), [blocks]);

	const heroArticle = useMemo(() => (article ? toHeroArticleView(article) : null), [article]);

	const lightboxImages = useMemo<ArticleMediaImage[]>(() => {
		if (!article || !heroArticle) return [];
		const blockImgs = collectArticleLightboxImages(blocks);
		if (article.coverImageUrl) {
			const heroImg: ArticleMediaImage = {
				id: `hero-${article.slug}`,
				src: article.coverImageUrl,
				alt: article.coverImageAlt ?? article.title,
				title: article.title,
				orientation: 'landscape',
				aspectRatio: '16/9',
				figureLabel: 'Foto Utama · Lanskap 16:9',
				caption: article.coverImageAlt ?? article.excerpt ?? article.title,
				credit: heroArticle.author
			};
			return [heroImg, ...blockImgs];
		}
		return blockImgs;
	}, [article, blocks, heroArticle]);

	const relatedArticles = useMemo<ArticleSummaryItem[]>(
		() => (article ? article.relatedArticles.map(toSummaryItem) : []),
		[article]
	);

	const suggestedSummaryItems = useMemo<ArticleSummaryItem[]>(
		() => suggestedArticles.slice(0, 3).map(toSummaryItem),
		[suggestedArticles]
	);

	const prevArticle = useMemo(
		() => (article?.prevArticle ? toSummaryItem(article.prevArticle) : null),
		[article]
	);
	const nextArticle = useMemo(
		() => (article?.nextArticle ? toSummaryItem(article.nextArticle) : null),
		[article]
	);

	const handleCopyLink = () => {
		if (!article) return;
		const url = `${window.location.origin}/berita/${article.slug}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).catch(() => {});
		}
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 2200);
	};

	const handleScrollToSection = (sectionId: string) => {
		document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	if (isNotFound) {
		return (
			<ArticleNotFound
				slug={slug}
				suggestedArticles={suggestedSummaryItems}
				onNavigateNews={() => onNavigate('/berita')}
				onNavigateHome={() => onNavigate('/')}
				onOpenArticle={onOpenArticle}
			/>
		);
	}

	if (isError) {
		return (
			<section
				data-testid="article-detail-error-state"
				className="bg-portal-bg border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
					<div className="bg-portal-surface max-w-xl space-y-5 border border-white/10 p-8">
						<p className="text-portal-accent font-mono text-xs">Terjadi Kendala</p>
						<h1 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]">
							Gagal memuat detail artikel
						</h1>
						<p className="text-portal-muted text-sm leading-relaxed">
							Server tidak dapat memuat publikasi ini untuk sementara waktu. Silakan coba beberapa
							saat lagi.
						</p>
						<div className="flex flex-wrap items-center gap-3 pt-1">
							{onRetry && (
								<button
									type="button"
									onClick={onRetry}
									className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center px-5 text-xs font-semibold transition-colors"
								>
									Coba Lagi
								</button>
							)}
							<button
								type="button"
								onClick={() => onNavigate('/berita')}
								className="text-portal-fg inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium transition-colors hover:border-white/40"
							>
								Kembali ke Daftar Berita
							</button>
						</div>
					</div>
				</div>
			</section>
		);
	}

	if (isLoading || !article || !heroArticle) {
		return (
			<section
				aria-busy="true"
				aria-label="Memuat detail artikel"
				className="bg-portal-bg border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px] space-y-6 px-6 py-16 lg:px-10">
					<div className="bg-portal-surface h-5 w-40 animate-pulse" />
					<div className="bg-portal-surface h-12 max-w-3xl animate-pulse" />
					<div className="bg-portal-surface h-6 max-w-2xl animate-pulse" />
					<div className="bg-portal-surface aspect-[16/9] max-h-[520px] w-full animate-pulse" />
				</div>
			</section>
		);
	}

	return (
		<article
			className="bg-portal-bg"
			data-testid="article-detail-page"
			data-article-id={article.slug}
		>
			<ArticleDetailHero
				article={heroArticle}
				tags={article.tags}
				onOpenTag={onOpenTag}
				copiedUrl={copiedUrl}
				onNavigateHome={() => onNavigate('/')}
				onNavigateNews={() => onNavigate('/berita')}
				onCopyLink={handleCopyLink}
				onOpenHeroLightbox={() => setLightboxImageId(`hero-${article.slug}`)}
			/>

			<div className="border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<div className="border-b border-white/10 px-6 py-12 lg:col-span-8 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
							{hasBlocks ? (
								<ArticleBlockRenderer
									blocks={blocks}
									embeddedEvents={article.embeddedEvents}
									onOpenLightbox={(imgId) => setLightboxImageId(imgId)}
									onOpenEvent={onOpenEvent}
									onNavigateEventsIndex={() => onNavigate('/acara')}
									organizerEmail={organizerEmail}
								/>
							) : showLegacyFallback ? (
								<div
									data-testid="article-legacy-body"
									className="text-portal-fg-secondary [&_a]:text-portal-accent [&_h2]:font-display [&_h2]:text-portal-fg [&_h3]:font-display [&_h3]:text-portal-fg [&_strong]:text-portal-fg max-w-[68ch] space-y-5 text-[15.5px] leading-[1.8] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-white/20 [&_blockquote]:pl-5 [&_blockquote]:italic [&_h2]:pt-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h3]:pt-1 [&_h3]:text-xl [&_h3]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
									dangerouslySetInnerHTML={{ __html: legacyBodyHtml }}
								/>
							) : (
								<p className="text-portal-muted text-sm">
									Konten artikel ini belum memiliki blok publikasi.
								</p>
							)}
						</div>

						<ArticleDetailSidebar
							article={heroArticle}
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
				key={article.slug}
				images={lightboxImages}
				activeImageId={lightboxImageId}
				onSelectImageId={setLightboxImageId}
			/>
		</article>
	);
}
