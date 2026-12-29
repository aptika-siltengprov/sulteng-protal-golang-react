import {
	RiArrowLeftLine,
	RiCheckLine,
	RiFullscreenLine,
	RiPrinterLine,
	RiShareLine
} from '@remixicon/react';
import type { NewsArticle } from '../model.types';
import { ResilientImage } from '../resilient-image';

interface ArticleDetailHeroProps {
	article: NewsArticle;
	copiedUrl: boolean;
	onNavigateHome: () => void;
	onNavigateNews: () => void;
	onCopyLink: () => void;
	onOpenHeroLightbox: () => void;
}

export function ArticleDetailHero({
	article,
	copiedUrl,
	onNavigateHome,
	onNavigateNews,
	onCopyLink,
	onOpenHeroLightbox
}: ArticleDetailHeroProps) {
	return (
		<>
			<div className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb artikel"
						className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]"
					>
						<button
							type="button"
							onClick={onNavigateHome}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={onNavigateNews}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Berita &amp; Partisipasi
						</button>
						<span aria-hidden="true">/</span>
						<span className="text-[#FF4D24]">{article.category}</span>
					</nav>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={onNavigateNews}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Daftar Berita</span>
						</button>

						<button
							type="button"
							onClick={onCopyLink}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{copiedUrl ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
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
							className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0] sm:inline-flex"
						>
							<RiPrinterLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Cetak</span>
						</button>
					</div>
				</div>
			</div>

			<header className="border-b border-white/10 bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
					<div className="max-w-4xl space-y-5">
						<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
							<span className="text-[#FF4D24]">{article.category}</span>
							<span aria-hidden="true">·</span>
							<span className="tabular-nums">{article.date}</span>
							<span aria-hidden="true">·</span>
							<span>{article.readTime}</span>
							<span aria-hidden="true">·</span>
							<span>Oleh {article.author}</span>
						</div>

						<h1 className="font-display text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]">
							{article.title}
						</h1>

						<p className="max-w-3xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
							{article.excerpt}
						</p>
					</div>

					{article.image && (
						<figure className="mt-10 border border-white/10 bg-[#0E0E11]">
							<button
								type="button"
								onClick={onOpenHeroLightbox}
								aria-label={`Perbesar foto utama: ${article.title}`}
								className="group relative block aspect-[16/9] max-h-[580px] w-full cursor-pointer overflow-hidden border-b border-white/10 bg-[#131316] text-left"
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
									className="absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center border border-white/25 bg-[#0B0B0C]/85 text-[#F4F4F0] backdrop-blur-sm transition-colors group-hover:border-[#FF4D24] group-hover:text-[#FF4D24]"
								>
									<RiFullscreenLine className="h-4 w-4" />
								</span>
							</button>
							<figcaption className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:px-6">
								<p className="text-xs leading-relaxed text-[#A1A1AA]">
									{article.imageAlt ?? article.excerpt}
								</p>
								<span className="shrink-0 font-mono text-[11px] text-[#8E8E95]">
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
