import {
	RiArrowLeftLine,
	RiArrowRightLine,
	RiArrowRightUpLine,
	RiCheckLine,
	RiFullscreenLine,
	RiPrinterLine,
	RiShareLine
} from '@remixicon/react';
import { useMemo, useState } from 'react';
import { ARTICLE_BLOCKS_BY_ID } from '../model.article-block-data';
import {
	collectArticleLightboxImages,
	extractArticleOutline,
	getArticleBlockStats,
	type ArticleBlock,
	type ArticleMediaImage
} from '../model.article-blocks';
import { NEWS_ARTICLES } from '../model.data';
import type { NewsArticle } from '../model.types';
import { usePortal } from '../portal-context';
import { ResilientImage } from '../resilient-image';
import { ArticleBlockRenderer } from './article-block-renderer';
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
}

export function PortalArticleDetailPage({ slug }: PortalArticleDetailPageProps) {
	const { navigate, openArticle, openEvent, goToRequestForm } = usePortal();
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

	const prevArticle = articleIndex > 0 ? NEWS_ARTICLES[articleIndex - 1] : null;
	const nextArticle =
		articleIndex >= 0 && articleIndex < NEWS_ARTICLES.length - 1
			? NEWS_ARTICLES[articleIndex + 1]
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
							Artikel mungkin telah dipindahkan atau alamat tautan tidak sesuai. Anda dapat kembali
							ke indeks berita atau memilih publikasi resmi terbaru di bawah ini.
						</p>
						<div className="flex flex-wrap items-center gap-3 pt-2">
							<button
								type="button"
								onClick={() => navigate('/berita')}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Kembali ke Daftar Berita</span>
							</button>
							<button
								type="button"
								onClick={() => navigate('/')}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
							>
								Ke Beranda
							</button>
						</div>
					</div>

					<div className="mt-10 grid grid-cols-1 divide-y divide-white/10 border border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
						{NEWS_ARTICLES.slice(0, 3).map((item) => (
							<button
								key={item.id}
								type="button"
								onClick={() => openArticle(item.id)}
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

	return (
		<article
			className="bg-[#0B0B0C]"
			data-testid="article-detail-page"
			data-article-id={article.id}
		>
			<div className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb artikel"
						className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]"
					>
						<button
							type="button"
							onClick={() => navigate('/')}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={() => navigate('/berita')}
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
							onClick={() => navigate('/berita')}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Daftar Berita</span>
						</button>

						<button
							type="button"
							onClick={handleCopyLink}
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
								onClick={() => setLightboxImageId(`hero-${article.id}`)}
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

			<div className="border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<div className="border-b border-white/10 px-6 py-12 lg:col-span-8 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
							<ArticleBlockRenderer
								blocks={blocks}
								onOpenLightbox={(imgId) => setLightboxImageId(imgId)}
								onOpenEvent={openEvent}
								onNavigateEventsIndex={() => navigate('/acara')}
							/>
						</div>

						<aside
							aria-label="Navigasi isi dan informasi publikasi"
							className="bg-[#0E0E11] lg:col-span-4"
						>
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
															onClick={() => handleScrollToSection(entry.id)}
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
											<dd className="font-mono text-[#F4F4F0] tabular-nums">
												{stats.imageCount} Foto
											</dd>
										</div>
										<div className="flex items-baseline justify-between gap-4 py-2.5">
											<dt className="text-[#8E8E95]">Video &amp; Embed</dt>
											<dd className="font-mono text-[#F4F4F0] tabular-nums">
												{stats.videoCount} Video
											</dd>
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
												<dd className="font-mono text-[#FF4D24] tabular-nums">
													{stats.eventCount} Acara
												</dd>
											</div>
										)}
									</dl>

									<button
										type="button"
										onClick={() => goToRequestForm('Permohonan Informasi PPID')}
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
												onClick={() => openArticle(item.id)}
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
					</div>
				</div>
			</div>

			<nav
				aria-label="Navigasi artikel sebelumnya dan berikutnya"
				className="border-b border-white/10 bg-[#0E0E11]"
			>
				<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
					{prevArticle ? (
						<button
							type="button"
							onClick={() => openArticle(prevArticle.id)}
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
							onClick={() => navigate('/berita')}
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
							onClick={() => openArticle(nextArticle.id)}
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
							onClick={() => navigate('/berita')}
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

			<ArticleLightboxModal
				key={article.id}
				images={lightboxImages}
				activeImageId={lightboxImageId}
				onSelectImageId={setLightboxImageId}
			/>
		</article>
	);
}
