import { RiArrowRightUpLine } from '@remixicon/react';
import type { ArticleBlockStats, ArticleOutlineItem } from '../model.article-blocks';
import type { NewsArticle } from '../model.types';

interface ArticleDetailSidebarProps {
	article: NewsArticle;
	outline: ArticleOutlineItem[];
	stats: ArticleBlockStats;
	relatedArticles: NewsArticle[];
	onScrollToSection: (sectionId: string) => void;
	onRequestPpidCopy: () => void;
	onOpenArticle: (articleId: string) => void;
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
		<aside aria-label="Navigasi isi dan informasi publikasi" className="bg-[#0E0E11] lg:col-span-4">
			<div className="no-scrollbar divide-y divide-white/10 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4.5rem)] lg:overflow-y-auto lg:pb-20">
				{outline.length > 0 && (
					<div className="space-y-4 p-6 lg:p-8">
						<div className="space-y-1">
							<p className="font-mono text-xs text-[#FF4D24]">Daftar Isi Artikel</p>
							<h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#F4F4F0]">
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
											className="group flex w-full cursor-pointer items-baseline gap-3 py-3 text-left text-xs transition-colors hover:text-[#FF4D24]"
										>
											<span className="shrink-0 font-mono text-[#FF4D24] tabular-nums">
												{`${String(idx + 1).padStart(2, '0')}.`}
											</span>
											<span className="leading-snug text-[#D4D4D8] group-hover:text-[#F4F4F0]">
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
						<p className="font-mono text-xs text-[#8E8E95]">Ringkasan Publikasi</p>
						<h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#F4F4F0]">
							Detail &amp; Komposisi Blok
						</h2>
					</div>

					<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-[#8E8E95]">Unit Penerbit</dt>
							<dd className="text-right font-medium text-[#F4F4F0]">{article.author}</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-[#8E8E95]">Total Blok Dinamis</dt>
							<dd className="font-mono text-[#F4F4F0] tabular-nums">{stats.total} Blok</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-[#8E8E95]">Foto &amp; Galeri</dt>
							<dd className="font-mono text-[#F4F4F0] tabular-nums">{stats.imageCount} Foto</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-[#8E8E95]">Video &amp; Embed</dt>
							<dd className="font-mono text-[#F4F4F0] tabular-nums">{stats.videoCount} Video</dd>
						</div>
						<div className="flex items-baseline justify-between gap-4 py-2.5">
							<dt className="text-[#8E8E95]">Tabel &amp; Berkas</dt>
							<dd className="font-mono text-[#F4F4F0] tabular-nums">
								{stats.tableCount} Tabel · {stats.fileCount} Berkas
							</dd>
						</div>
						{stats.eventCount > 0 && (
							<div className="flex items-baseline justify-between gap-4 py-2.5">
								<dt className="text-[#8E8E95]">Agenda Tersemat</dt>
								<dd className="font-mono text-[#FF4D24] tabular-nums">{stats.eventCount} Acara</dd>
							</div>
						)}
					</dl>

					<button
						type="button"
						onClick={onRequestPpidCopy}
						className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<span>Tanya / Minta Salinan PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-4 p-6 lg:p-8">
					<div className="space-y-1">
						<p className="font-mono text-xs text-[#FF4D24]">Publikasi Lainnya</p>
						<h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#F4F4F0]">
							Berita &amp; Pengumuman Terkait
						</h2>
					</div>

					<div className="divide-y divide-white/10 border-t border-white/10">
						{relatedArticles.map((item) => (
							<button
								key={item.id}
								type="button"
								onClick={() => onOpenArticle(item.id)}
								className="group flex w-full cursor-pointer items-start justify-between gap-3 py-4 text-left transition-colors hover:text-[#FF4D24]"
							>
								<div className="space-y-1">
									<p className="font-mono text-[11px] text-[#8E8E95]">
										<span className="text-[#FF4D24]">{item.category}</span> · {item.date}
									</p>
									<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24]">
										{item.title}
									</p>
								</div>
								<RiArrowRightUpLine
									className="mt-1 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-hover:text-[#FF4D24]"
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
