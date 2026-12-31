import {
	RiArrowLeftLine,
	RiCheckLine,
	RiFullscreenLine,
	RiPrinterLine,
	RiShareLine
} from '@remixicon/react';
import type { NewsArticle } from '../model.public';
import { ResilientImage } from '@/components/portal';

export type ArticleHeroArticle = Omit<NewsArticle, 'category'> & {
	category: string;
};

interface ArticleHeroTag {
	id: string;
	name: string;
	slug: string;
}

interface ArticleHeroTagChipProps {
	tag: ArticleHeroTag;
	onOpenTag?: (tagSlug: string) => void;
}

function ArticleHeroTagChip({ tag, onOpenTag }: ArticleHeroTagChipProps) {
	return (
		<button
			type="button"
			onClick={() => onOpenTag?.(tag.slug)}
			className="bg-portal-surface text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent cursor-pointer border border-white/15 px-3 py-1 font-mono text-xs transition-colors"
		>
			#{tag.name}
		</button>
	);
}

interface ArticleDetailHeroProps {
	article: ArticleHeroArticle;
	tags?: readonly ArticleHeroTag[];
	onOpenTag?: (tagSlug: string) => void;
	copiedUrl: boolean;
	onNavigateHome: () => void;
	onNavigateNews: () => void;
	onCopyLink: () => void;
	onOpenHeroLightbox: () => void;
}

export function ArticleDetailHero({
	article,
	tags = [],
	onOpenTag,
	copiedUrl,
	onNavigateHome,
	onNavigateNews,
	onCopyLink,
	onOpenHeroLightbox
}: ArticleDetailHeroProps) {
	return (
		<>
			<div className="bg-portal-surface border-b border-white/10">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb artikel"
						className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs"
					>
						<button
							type="button"
							onClick={onNavigateHome}
							className="hover:text-portal-fg cursor-pointer transition-colors"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={onNavigateNews}
							className="hover:text-portal-fg cursor-pointer transition-colors"
						>
							Berita &amp; Partisipasi
						</button>
						<span aria-hidden="true">/</span>
						<span className="text-portal-accent">{article.category}</span>
					</nav>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={onNavigateNews}
							className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Daftar Berita</span>
						</button>

						<button
							type="button"
							onClick={onCopyLink}
							className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors"
						>
							{copiedUrl ? (
								<>
									<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
									<span>Tautan Disalin</span>
								</>
							) : (
								<>
									<RiShareLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Salin Tautan</span>
								</>
							)}
						</button>

						<button
							type="button"
							onClick={() => window.print()}
							className="text-portal-fg-secondary hover:text-portal-fg hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40 sm:inline-flex"
						>
							<RiPrinterLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Cetak</span>
						</button>
					</div>
				</div>
			</div>

			<header className="bg-portal-bg border-b border-white/10">
				<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
					<div className="max-w-4xl space-y-5">
						<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
							<span className="text-portal-accent">{article.category}</span>
							<span aria-hidden="true">·</span>
							<span className="tabular-nums">{article.date}</span>
							<span aria-hidden="true">·</span>
							<span>{article.readTime}</span>
							<span aria-hidden="true">·</span>
							<span>Oleh {article.author}</span>
						</div>

						<h1 className="font-display text-portal-fg text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance]">
							{article.title}
						</h1>

						<p className="text-portal-fg-muted max-w-3xl text-base leading-relaxed sm:text-lg">
							{article.excerpt}
						</p>

						{tags.length > 0 && (
							<div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Label artikel">
								{tags.map((tag) => (
									<ArticleHeroTagChip key={tag.id} tag={tag} onOpenTag={onOpenTag} />
								))}
							</div>
						)}
					</div>

					{article.image && (
						<figure className="bg-portal-surface mt-10 border border-white/10">
							<button
								type="button"
								onClick={onOpenHeroLightbox}
								aria-label={`Perbesar foto utama: ${article.title}`}
								className="group bg-portal-elevated relative block aspect-[16/9] max-h-[580px] w-full cursor-pointer overflow-hidden border-b border-white/10 text-left"
							>
								<ResilientImage
									src={article.image}
									alt={article.imageAlt ?? article.title}
									title={article.title}
									priority
									className="h-full w-full"
									imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.015]"
								/>
								<span
									aria-hidden="true"
									className="bg-portal-bg/85 text-portal-fg group-hover:border-portal-accent group-hover:text-portal-accent absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center border border-white/25 backdrop-blur-sm transition-colors"
								>
									<RiFullscreenLine className="h-4 w-4" />
								</span>
							</button>
							<figcaption className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:px-6">
								<p className="text-portal-fg-muted text-xs leading-relaxed">
									{article.imageAlt ?? article.excerpt}
								</p>
								<span className="text-portal-muted shrink-0 font-mono text-[11px]">
									Foto Utama · {article.author}
								</span>
							</figcaption>
						</figure>
					)}
				</div>
			</header>
		</>
	);
}
