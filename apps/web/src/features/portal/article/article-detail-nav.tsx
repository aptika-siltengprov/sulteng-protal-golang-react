import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightUpLine } from '@remixicon/react';
import type { NewsArticle } from '../model.types';

interface ArticleNotFoundProps {
	slug: string;
	suggestedArticles: NewsArticle[];
	onNavigateNews: () => void;
	onNavigateHome: () => void;
	onOpenArticle: (articleId: string) => void;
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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
				<div className="max-w-2xl space-y-6 border border-white/10 bg-[#0E0E11] p-8 sm:p-10">
					<p className="font-mono text-xs text-[#FF4D24]">404 · Artikel Tidak Ditemukan</p>
					<h1
						id="article-not-found-title"
						className="font-display text-3xl leading-tight font-bold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
					>
						Publikasi dengan tautan &ldquo;{slug}&rdquo; tidak tersedia.
					</h1>
					<p className="text-sm leading-relaxed text-[#8E8E95]">
						Artikel mungkin telah dipindahkan atau alamat tautan tidak sesuai. Anda dapat kembali ke
						indeks berita atau memilih publikasi resmi terbaru di bawah ini.
					</p>
					<div className="flex flex-wrap items-center gap-3 pt-2">
						<button
							type="button"
							onClick={onNavigateNews}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Kembali ke Daftar Berita</span>
						</button>
						<button
							type="button"
							onClick={onNavigateHome}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
						>
							Ke Beranda
						</button>
					</div>
				</div>

				<div className="mt-10 grid grid-cols-1 divide-y divide-white/10 border border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
					{suggestedArticles.map((item) => (
						<button
							key={item.id}
							type="button"
							onClick={() => onOpenArticle(item.id)}
							className="group flex cursor-pointer flex-col justify-between gap-4 bg-[#0B0B0C] p-6 text-left transition-colors hover:bg-[#111114]"
						>
							<div className="space-y-2">
								<p className="font-mono text-xs text-[#8E8E95]">
									<span className="text-[#FF4D24]">{item.category}</span> · {item.date}
								</p>
								<p className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24]">
									{item.title}
								</p>
							</div>
							<span className="inline-flex items-center gap-1 font-mono text-xs text-[#D4D4D8] group-hover:text-[#FF4D24]">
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
	prevArticle: NewsArticle | null;
	nextArticle: NewsArticle | null;
	onOpenArticle: (articleId: string) => void;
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
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
				{prevArticle ? (
					<button
						type="button"
						onClick={() => onOpenArticle(prevArticle.id)}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Publikasi Sebelumnya</span>
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							{prevArticle.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateNews}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Indeks Berita &amp; Pengumuman</span>
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							Lihat seluruh publikasi resmi PPID
						</span>
					</button>
				)}

				{nextArticle ? (
					<button
						type="button"
						onClick={() => onOpenArticle(nextArticle.id)}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<span>Publikasi Berikutnya</span>
							<RiArrowRightLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							{nextArticle.title}
						</span>
					</button>
				) : (
					<button
						type="button"
						onClick={onNavigateNews}
						className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
							<span>Kembali ke Arsip</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
						<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
							Jelajahi semua berita &amp; konsultasi kebijakan
						</span>
					</button>
				)}
			</div>
		</nav>
	);
}
