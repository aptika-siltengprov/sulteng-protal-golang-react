import { RiArrowRightUpLine } from '@remixicon/react';
import type { ArticleBlockStats, ArticleOutlineItem } from '../model.blocks';
import type { ArticleHeroArticle } from './article-detail-hero';

export interface ArticleSummaryItem {
	slug: string;
	title: string;
	category: string;
	date: string;
}

interface ArticleDetailSidebarProps {
	article: ArticleHeroArticle;
	outline: ArticleOutlineItem[];
	stats: ArticleBlockStats;
	relatedArticles: readonly ArticleSummaryItem[];
	onScrollToSection: (sectionId: string) => void;
	onRequestPpidCopy: () => void;
	onOpenArticle: (articleSlug: string) => void;
}

export function ArticleDetailSidebar({
	article,
	outline,
	stats,
	relatedArticles,
	onScrollToSection,
	onRequestPpidCopy,
	onOpenArticle
}: ArticleDetailSidebarProps) {
	return (
		<aside
			aria-label="Navigasi isi dan informasi publikasi"
			className="bg-portal-surface lg:col-span-4"
		>
			<div className="no-scrollbar divide-y divide-white/10 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4.5rem)] lg:overflow-y-auto lg:pb-20">
				{outline.length > 0 && (
					<div className="space-y-4 p-6 lg:p-8">
						<div className="space-y-1">
							<p className="text-portal-accent font-mono text-xs">Daftar Isi Artikel</p>
							<h2 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
								Lompat ke Bagian
							</h2>
						</div>

						<nav aria-label="Daftar isi artikel">
							<ul className="divide-y divide-white/10 border-y border-white/10">
								{outline.map((entry, idx) => (
									<li key={entry.id}>
										<button
											type="button"
											onClick={() => onScrollToSection(entry.id)}
											className="group hover:text-portal-accent flex w-full cursor-pointer items-baseline gap-3 py-3 text-left text-xs transition-colors"
										>
											<span className="text-portal-accent shrink-0 font-mono tabular-nums">
												{`${String(idx + 1).padStart(2, '0')}.`}
											</span>
											<span className="text-portal-fg-secondary group-hover:text-portal-fg leading-snug">
												{entry.label}
											</span>
										</button>
									</li>
								))}
							</ul>
						</nav>
					</div>
				)}

				<div className="space-y-4 p-6 lg:p-8">
					<div className="space-y-1">
						<p className="text-portal-muted font-mono text-xs">Ringkasan Publikasi</p>
						<h2 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							Detail &amp; Komposisi Blok
						</h2>
					</div>

					<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-portal-muted">Unit Penerbit</dt>
							<dd className="text-portal-fg text-right font-medium">{article.author}</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-portal-muted">Total Blok Dinamis</dt>
							<dd className="text-portal-fg font-mono tabular-nums">{stats.total} Blok</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-portal-muted">Foto &amp; Galeri</dt>
							<dd className="text-portal-fg font-mono tabular-nums">{stats.imageCount} Foto</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-portal-muted">Video &amp; Embed</dt>
							<dd className="text-portal-fg font-mono tabular-nums">{stats.videoCount} Video</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-portal-muted">Tabel &amp; Berkas</dt>
							<dd className="text-portal-fg font-mono tabular-nums">
								{stats.tableCount} Tabel · {stats.fileCount} Berkas
							</dd>
						</div>
						{stats.eventCount > 0 && (
							<div className="flex items-baseline justify-between gap-4 py-2.5">
								<dt className="text-portal-muted">Agenda Tersemat</dt>
								<dd className="text-portal-accent font-mono tabular-nums">
									{stats.eventCount} Acara
								</dd>
							</div>
						)}
					</dl>

					<button
						type="button"
						onClick={onRequestPpidCopy}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 px-4 text-xs font-semibold transition-colors"
					>
						<span>Tanya / Minta Salinan PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-4 p-6 lg:p-8">
					<div className="space-y-1">
						<p className="text-portal-accent font-mono text-xs">Publikasi Lainnya</p>
						<h2 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							Berita &amp; Pengumuman Terkait
						</h2>
					</div>

					<div className="divide-y divide-white/10 border-t border-white/10">
						{relatedArticles.map((item) => (
							<button
								key={item.slug}
								type="button"
								onClick={() => onOpenArticle(item.slug)}
								className="group hover:text-portal-accent flex w-full cursor-pointer items-start justify-between gap-3 py-4 text-left transition-colors"
							>
								<div className="space-y-1">
									<p className="text-portal-muted font-mono text-[11px]">
										<span className="text-portal-accent">{item.category}</span> · {item.date}
									</p>
									<p className="font-display text-portal-fg group-hover:text-portal-accent text-sm leading-snug font-semibold transition-colors">
										{item.title}
									</p>
								</div>
								<RiArrowRightUpLine
									className="text-portal-subtle group-hover:text-portal-accent mt-1 h-4 w-4 shrink-0 transition-colors"
									aria-hidden="true"
								/>
							</button>
						))}
					</div>
				</div>
			</div>
		</aside>
	);
}
