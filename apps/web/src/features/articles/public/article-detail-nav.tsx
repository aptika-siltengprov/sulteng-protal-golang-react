import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightUpLine } from '@remixicon/react';
import type { ArticleSummaryItem } from './article-detail-sidebar';

interface ArticleNotFoundProps {
	slug: string;
	suggestedArticles: readonly ArticleSummaryItem[];
	onNavigateNews: () => void;
	onNavigateHome: () => void;
	onOpenArticle: (articleSlug: string) => void;
}

export function ArticleNotFound({
	slug,
	suggestedArticles,
	onNavigateNews,
	onNavigateHome,
	onOpenArticle
}: ArticleNotFoundProps) {
	return (
		<section
			aria-labelledby="article-not-found-title"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
				<div className="bg-portal-surface max-w-2xl space-y-6 border border-white/10 p-8 sm:p-10">
					<p className="text-portal-accent font-mono text-xs">404 · Artikel Tidak Ditemukan</p>
					<h1
						id="article-not-found-title"
						className="font-display text-portal-fg text-3xl leading-tight font-bold tracking-[-0.03em] sm:text-4xl"
					>
						Publikasi dengan tautan &ldquo;{slug}&rdquo; tidak tersedia.
					</h1>
					<p className="text-portal-muted text-sm leading-relaxed">
						Artikel mungkin telah dipindahkan atau alamat tautan tidak sesuai. Anda dapat kembali ke
						indeks berita atau memilih publikasi resmi terbaru di bawah ini.
					</p>
					<div className="flex flex-wrap items-center gap-3 pt-2">
						<button
							type="button"
							onClick={onNavigateNews}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kembali ke Daftar Berita</span>
						</button>
						<button
							type="button"
							onClick={onNavigateHome}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							Ke Beranda
						</button>
					</div>
				</div>

				<div className="mt-10 grid grid-cols-1 divide-y divide-white/10 border border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
					{suggestedArticles.map((item) => (
						<button
							key={item.slug}
							type="button"
							onClick={() => onOpenArticle(item.slug)}
							className="group bg-portal-bg hover:bg-portal-surface-hover flex cursor-pointer flex-col justify-between gap-4 p-6 text-left transition-colors"
						>
							<div className="space-y-2">
								<p className="text-portal-muted font-mono text-xs">
									<span className="text-portal-accent">{item.category}</span> · {item.date}
								</p>
								<p className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold">
									{item.title}
								</p>
							</div>
							<span className="text-portal-fg-secondary group-hover:text-portal-accent inline-flex items-center gap-1 font-mono text-xs">
								<span>Baca Publikasi</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</span>
						</button>
					))}
				</div>
			</div>
		</section>
	);
}

interface ArticleDetailNavProps {
	prevArticle: ArticleSummaryItem | null;
	nextArticle: ArticleSummaryItem | null;
	onOpenArticle: (articleSlug: string) => void;
	onNavigateNews: () => void;
}

export function ArticleDetailNav({
	prevArticle,
	nextArticle,
	onOpenArticle,
	onNavigateNews
}: ArticleDetailNavProps) {
	return (
		<nav
			aria-label="Navigasi artikel sebelumnya dan berikutnya"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
				{prevArticle ? (
					<button
						type="button"
						onClick={() => onOpenArticle(prevArticle.slug)}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Publikasi Sebelumnya</span>
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							{prevArticle.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateNews}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Indeks Berita &amp; Pengumuman</span>
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							Lihat seluruh publikasi resmi PPID
						</span>
					</button>
				)}

				{nextArticle ? (
					<button
						type="button"
						onClick={() => onOpenArticle(nextArticle.slug)}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors md:items-end md:text-right lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<span>Publikasi Berikutnya</span>
							<RiArrowRightLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							{nextArticle.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateNews}
						className="group hover:bg-portal-surface-hover flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors md:items-end md:text-right lg:px-10"
					>
						<span className="text-portal-muted group-hover:text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<span>Kembali ke Arsip</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold sm:text-lg">
							Jelajahi semua berita &amp; konsultasi kebijakan
						</span>
					</button>
				)}
			</div>
		</nav>
	);
}
