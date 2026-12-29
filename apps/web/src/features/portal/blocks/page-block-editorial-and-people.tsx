import { useEffect, useState } from 'react';
import {
	RiArrowRightUpLine,
	RiFireLine,
	RiMailLine,
	RiNewspaperLine,
	RiCloseLine
} from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import {
	BlockNewsArticleItem,
	NewsCompactWireBlock,
	NewsEditorialGridBlock,
	NewsFeaturedSplitBlock,
	NewsPopularRankedBlock,
	TeamDirectoryRosterBlock,
	TeamPortraitGridBlock,
	TextEditorialLeadBlock,
	TextNumberedBriefBlock,
	TextSidebarNotesBlock,
	TextTwoColumnBlock
} from '../model.page-blocks-extra-data';
import { ResilientImage } from '../resilient-image';

interface NewsInteractionProps {
	onNavigateRoute: (route: PortalRoute) => void;
	onOpenArticle: (article: BlockNewsArticleItem) => void;
}

/* ============================================================================
 * A. PARAGRAPH TEXT ONLY — 4 ARCHITECTURAL VARIANTS (PURE TYPOGRAPHY)
 * ============================================================================ */

/** Variant 1 (Blok 13): Single-column narrow editorial reading measure + left metadata rail */
export function TextEditorialLeadBlockView({ block }: { block: TextEditorialLeadBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="text-editorial-lead"
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* Left metadata rail */}
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:pr-10 lg:pb-0">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
							<dl className="divide-y divide-white/10 border-y border-white/10">
								{block.metaItems.map((item) => (
									<div key={item.label} className="space-y-1 py-3">
										<dt className="font-mono text-[11px] text-[#71717A]">{item.label}</dt>
										<dd className="text-xs font-medium text-[#D4D4D8]">{item.value}</dd>
									</div>
								))}
							</dl>
						</div>
						<p className="font-mono text-[11px] leading-relaxed text-[#71717A]">{block.footnote}</p>
					</div>

					{/* Right reading column (optimal 65ch typographic measure) */}
					<div className="lg:col-span-8 lg:pl-4">
						<div className="max-w-[65ch] space-y-6">
							<h2 className="font-display text-2xl leading-[1.12] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-base leading-[1.7] font-medium text-[#F4F4F0] sm:text-lg">
								{block.lead}
							</p>
							<div className="space-y-4 border-t border-white/10 pt-6 text-[15px] leading-[1.75] text-[#D4D4D8]">
								{block.paragraphs.map((paragraph, idx) => (
									<p key={idx}>{paragraph}</p>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

/** Variant 2 (Blok 14): Two-column parallel essay with hairline divider & bottom takeaway strip */
export function TextTwoColumnBlockView({ block }: { block: TextTwoColumnBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="text-two-column"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				{/* Header band */}
				<div className="border-b border-white/10 px-6 py-10 lg:px-10 lg:py-12">
					<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
					<h2 className="font-display mt-3 max-w-4xl text-2xl leading-[1.1] font-bold tracking-[-0.03em] [text-wrap:balance] sm:text-[2.15rem]">
						<span className="text-[#71717A]">{block.mutedHeadline} </span>
						<span className="text-[#F4F4F0]">{block.primaryHeadline}</span>
					</h2>
				</div>

				{/* Balanced dual-column text grid */}
				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
					<article className="space-y-4 px-6 py-9 lg:px-10 lg:py-12">
						<h3 className="font-mono text-xs font-semibold text-[#F4F4F0]">
							<span className="mr-2 text-[#FF4D24] tabular-nums">01.</span>
							{block.leftColumnTitle}
						</h3>
						<div className="max-w-[60ch] space-y-4 text-[15px] leading-[1.75] text-[#D4D4D8]">
							{block.leftParagraphs.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
						</div>
					</article>

					<article className="space-y-4 px-6 py-9 lg:px-10 lg:py-12">
						<h3 className="font-mono text-xs font-semibold text-[#F4F4F0]">
							<span className="mr-2 text-[#FF4D24] tabular-nums">02.</span>
							{block.rightColumnTitle}
						</h3>
						<div className="max-w-[60ch] space-y-4 text-[15px] leading-[1.75] text-[#D4D4D8]">
							{block.rightParagraphs.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
						</div>
					</article>
				</div>

				{/* Concise bottom takeaway strip */}
				<div className="border-t border-white/10 bg-[#0B0B0C] px-6 py-5 lg:px-10">
					<div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
						<span className="shrink-0 font-mono text-xs font-semibold whitespace-nowrap text-[#FF4D24]">
							{block.takeawayLabel}
						</span>
						<p className="text-sm leading-relaxed text-[#F4F4F0]">{block.takeawayText}</p>
					</div>
				</div>
			</div>
		</section>
	);
}

/** Variant 3 (Blok 15): Structured multi-section prose + right reference notes rail */
export function TextSidebarNotesBlockView({ block }: { block: TextSidebarNotesBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="text-sidebar-notes"
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 border-b border-white/10 pb-6">
					<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
					<h2 className="font-display mt-2 text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
						{block.title}
					</h2>
				</div>

				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* 8-column structured prose */}
					<div className="divide-y divide-white/10 lg:col-span-8">
						{block.sections.map((section, idx) => (
							<div key={section.index} className={`space-y-2.5 ${idx === 0 ? 'pb-7' : 'py-7'}`}>
								<h3 className="font-display flex items-baseline gap-3 text-lg font-bold text-[#F4F4F0]">
									<span className="font-mono text-xs font-semibold text-[#FF4D24] tabular-nums">
										{section.index}.
									</span>
									<span>{section.heading}</span>
								</h3>
								<p className="max-w-[65ch] text-[15px] leading-[1.75] text-[#D4D4D8] sm:pl-7">
									{section.body}
								</p>
							</div>
						))}
					</div>

					{/* 4-column reference annotation box */}
					<aside
						aria-label={block.sidebarTitle}
						className="h-fit border border-white/10 bg-[#0E0E11] p-6 lg:col-span-4"
					>
						<p className="border-b border-white/10 pb-3 font-mono text-xs font-semibold text-[#F4F4F0]">
							{block.sidebarTitle}
						</p>
						<dl className="divide-y divide-white/10">
							{block.notes.map((note) => (
								<div key={note.label} className="space-y-1 py-3.5 last:pb-0">
									<dt className="font-mono text-[11px] text-[#8E8E95]">{note.label}</dt>
									<dd className="text-xs leading-relaxed font-medium text-[#F4F4F0]">
										{note.value}
									</dd>
								</div>
							))}
						</dl>
					</aside>
				</div>
			</div>
		</section>
	);
}

/** Variant 4 (Blok 16): Horizontal numbered policy-brief paragraph rows */
export function TextNumberedBriefBlockView({ block }: { block: TextNumberedBriefBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="text-numbered-brief"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="max-w-md text-xs leading-relaxed text-[#8E8E95] sm:text-sm">
						{block.intro}
					</p>
				</div>

				<ol className="divide-y divide-white/10 border-b border-white/10">
					{block.items.map((item) => (
						<li
							key={item.number}
							className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8"
						>
							<div className="flex items-baseline gap-4 lg:col-span-4">
								<span className="font-mono text-sm font-semibold text-[#FF4D24] tabular-nums">
									{item.number}
								</span>
								<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
									{item.heading}
								</h3>
							</div>

							<p className="max-w-[64ch] text-sm leading-[1.75] text-[#D4D4D8] lg:col-span-6">
								{item.paragraph}
							</p>

							<div className="lg:col-span-2 lg:text-right">
								<span className="font-mono text-[11px] text-[#8E8E95]">{item.tag}</span>
							</div>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

/* ============================================================================
 * B. RECENT & POPULAR NEWS / BERITA / ARTIKEL — 4 EDITORIAL VARIANTS
 * ============================================================================ */

/** Variant 1 (Blok 17): Featured lead story (7 cols) + 3 stacked recent headlines (5 cols) */
export function NewsFeaturedSplitBlockView({
	block,
	onNavigateRoute,
	onOpenArticle
}: { block: NewsFeaturedSplitBlock } & NewsInteractionProps) {
	const lead = block.featuredArticle;

	return (
		<section
			id={block.id}
			data-page-block="news-featured-split"
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-8 sm:flex-row sm:items-end lg:px-10">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">
							{block.modeLabel} · {block.eyebrow}
						</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigateRoute(block.archiveRoute)}
						className="inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#131316] px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<span>Semua Berita</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					{/* Featured primary article */}
					<article className="flex flex-col border-b border-white/10 lg:col-span-7 lg:border-r lg:border-b-0">
						{lead.image && (
							<button
								type="button"
								onClick={() => onOpenArticle(lead)}
								aria-label={`Baca berita utama: ${lead.title}`}
								className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden border-b border-white/10 bg-[#131316] text-left"
							>
								<ResilientImage
									src={lead.image}
									alt={lead.imageAlt ?? lead.title}
									title={lead.title}
									className="h-full w-full"
									imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
								/>
							</button>
						)}

						<div className="flex flex-1 flex-col justify-between gap-5 px-6 py-7 lg:px-10 lg:py-8">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
									<span className="text-[#FF4D24]">{lead.category}</span>
									{' · '}
									{lead.date}
									{' · '}
									{lead.readTime}
								</p>
								<h3 className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
									<button
										type="button"
										onClick={() => onOpenArticle(lead)}
										className="cursor-pointer text-left transition-colors hover:text-[#FF4D24]"
									>
										{lead.title}
									</button>
								</h3>
								<p className="max-w-[62ch] text-sm leading-relaxed text-[#D4D4D8]">
									{lead.excerpt}
								</p>
							</div>

							<div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
								<span className="font-mono text-[11px] text-[#8E8E95]">{lead.author}</span>
								<button
									type="button"
									onClick={() => onOpenArticle(lead)}
									className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:text-[#FF4D24]"
								>
									<span>Baca Selengkapnya</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					</article>

					{/* 3 side recent articles */}
					<div className="flex flex-col divide-y divide-white/10 bg-[#0E0E11] lg:col-span-5">
						{block.sideArticles.map((article, idx) => (
							<article
								key={article.id}
								className="flex flex-1 flex-col justify-between gap-3 px-6 py-6 transition-colors hover:bg-white/[0.02] lg:px-8"
							>
								<div className="space-y-2">
									<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
										<span className="text-[#FF4D24]">0{idx + 1}</span>
										{' · '}
										<span className="text-[#F4F4F0]">{article.category}</span>
										{' · '}
										{article.date}
									</p>
									<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
										<button
											type="button"
											onClick={() => onOpenArticle(article)}
											className="cursor-pointer text-left transition-colors hover:text-[#FF4D24]"
										>
											{article.title}
										</button>
									</h3>
									<p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
										{article.excerpt}
									</p>
								</div>

								<div className="flex items-center justify-between gap-2 pt-1 font-mono text-[11px] text-[#71717A]">
									<span>{article.author}</span>
									<span className="tabular-nums">{article.readTime}</span>
								</div>
							</article>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}

/** Variant 2 (Blok 18): 3-column visual editorial grid */
export function NewsEditorialGridBlockView({
	block,
	onNavigateRoute,
	onOpenArticle
}: { block: NewsEditorialGridBlock } & NewsInteractionProps) {
	return (
		<section
			id={block.id}
			data-page-block="news-editorial-grid"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">
							{block.modeLabel} · {block.eyebrow}
						</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigateRoute(block.archiveRoute)}
						className="inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<span>Indeks Berita</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 border-t border-l border-white/10 md:grid-cols-3">
					{block.articles.slice(0, 3).map((article) => (
						<article
							key={article.id}
							className="group flex flex-col justify-between border-r border-b border-white/10 bg-[#0B0B0C]"
						>
							<div>
								{article.image && (
									<button
										type="button"
										onClick={() => onOpenArticle(article)}
										aria-label={`Buka artikel: ${article.title}`}
										className="block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-white/10 bg-[#131316] text-left"
									>
										<ResilientImage
											src={article.image}
											alt={article.imageAlt ?? article.title}
											title={article.title}
											className="h-full w-full"
											imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
										/>
									</button>
								)}

								<div className="space-y-3 p-6">
									<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
										<span className="text-[#FF4D24]">{article.category}</span>
										{' · '}
										{article.date}
										{' · '}
										{article.readTime}
									</p>
									<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
										<button
											type="button"
											onClick={() => onOpenArticle(article)}
											className="cursor-pointer text-left transition-colors hover:text-[#FF4D24]"
										>
											{article.title}
										</button>
									</h3>
									<p className="line-clamp-3 text-xs leading-relaxed text-[#A1A1AA]">
										{article.excerpt}
									</p>
								</div>
							</div>

							<div className="flex items-center justify-between gap-2 border-t border-white/10 px-6 py-4">
								<span className="truncate font-mono text-[11px] text-[#71717A]">
									{article.author}
								</span>
								<button
									type="button"
									onClick={() => onOpenArticle(article)}
									className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-mono text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:text-[#FF4D24]"
								>
									<span>Baca</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}

/** Variant 3 (Blok 19): Popular ranked articles 01–05 with view count ledger */
export function NewsPopularRankedBlockView({
	block,
	onNavigateRoute,
	onOpenArticle
}: { block: NewsPopularRankedBlock } & NewsInteractionProps) {
	return (
		<section
			id={block.id}
			data-page-block="news-popular-ranked"
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* Left editorial intro */}
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:pr-10 lg:pb-0">
						<div className="space-y-4">
							<p className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FF4D24]">
								<RiFireLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>{block.eyebrow}</span>
							</p>
							<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-sm leading-relaxed text-[#A1A1AA]">{block.summary}</p>
						</div>

						<div className="space-y-4 border-t border-white/10 pt-5">
							<p className="font-mono text-xs text-[#8E8E95]">{block.periodLabel}</p>
							<button
								type="button"
								onClick={() => onNavigateRoute(block.archiveRoute)}
								className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#131316] px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
							>
								<span>Buka Arsip Berita</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>

					{/* Right 01–05 ranked list */}
					<ol className="divide-y divide-white/10 border-t border-white/10 lg:col-span-8 lg:border-t-0">
						{block.articles.slice(0, 5).map((article, idx) => (
							<li key={article.id}>
								<button
									type="button"
									onClick={() => onOpenArticle(article)}
									className="group flex w-full cursor-pointer flex-col justify-between gap-4 py-5 text-left transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:px-3"
								>
									<div className="flex items-start gap-4 sm:gap-6">
										<span className="font-display text-2xl leading-none font-bold text-[#FF4D24] tabular-nums sm:text-3xl">
											{String(idx + 1).padStart(2, '0')}
										</span>
										<div className="space-y-1.5">
											<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
												<span className="text-[#F4F4F0]">{article.category}</span>
												{' · '}
												{article.date}
												{' · '}
												{article.author}
											</p>
											<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24] sm:text-lg">
												{article.title}
											</h3>
										</div>
									</div>

									<div className="flex shrink-0 items-center justify-between gap-3 pl-10 sm:flex-col sm:items-end sm:pl-0">
										<span className="font-mono text-xs font-semibold whitespace-nowrap text-[#D4D4D8] tabular-nums">
											{article.viewsLabel}
										</span>
										<span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#71717A] group-hover:text-[#F4F4F0]">
											<span>Baca</span>
											<RiArrowRightUpLine className="h-3 w-3" aria-hidden="true" />
										</span>
									</div>
								</button>
							</li>
						))}
					</ol>
				</div>
			</div>
		</section>
	);
}

/** Variant 4 (Blok 20): Interactive dual-mode compact news wire (Terbaru vs Populer) */
export function NewsCompactWireBlockView({
	block,
	onNavigateRoute,
	onOpenArticle
}: { block: NewsCompactWireBlock } & NewsInteractionProps) {
	const [mode, setMode] = useState<'recent' | 'popular'>('recent');
	const activeList = mode === 'recent' ? block.recentArticles : block.popularArticles;

	return (
		<section
			id={block.id}
			data-page-block="news-compact-wire"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FF4D24]">
							<RiNewspaperLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>{block.eyebrow}</span>
						</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<div className="flex shrink-0 flex-wrap items-center gap-2">
						<div
							role="group"
							aria-label="Urutan tampilan arus berita"
							className="flex items-center border border-white/15 bg-[#0B0B0C] p-0.5"
						>
							<button
								type="button"
								aria-pressed={mode === 'recent'}
								onClick={() => setMode('recent')}
								className={`h-8 cursor-pointer px-3 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
									mode === 'recent'
										? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
										: 'text-[#A1A1AA] hover:text-[#F4F4F0]'
								}`}
							>
								Terbaru
							</button>
							<button
								type="button"
								aria-pressed={mode === 'popular'}
								onClick={() => setMode('popular')}
								className={`h-8 cursor-pointer px-3 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
									mode === 'popular'
										? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
										: 'text-[#A1A1AA] hover:text-[#F4F4F0]'
								}`}
							>
								Populer
							</button>
						</div>

						<button
							type="button"
							onClick={() => onNavigateRoute(block.archiveRoute)}
							className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Arsip</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>

				<div className="grid grid-cols-1 border-t border-l border-white/10 md:grid-cols-2">
					{activeList.slice(0, 6).map((article, idx) => (
						<article
							key={`${mode}-${article.id}`}
							className="group flex flex-col justify-between gap-3 border-r border-b border-white/10 bg-[#0B0B0C] p-6 transition-colors hover:bg-[#131316]"
						>
							<div className="space-y-2">
								<div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8E8E95] tabular-nums">
									<span>
										<span className="text-[#FF4D24]">{String(idx + 1).padStart(2, '0')}</span>
										{' · '}
										<span className="text-[#F4F4F0]">{article.category}</span>
										{' · '}
										{article.date}
									</span>
									<span>{mode === 'popular' ? article.viewsLabel : article.readTime}</span>
								</div>

								<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
									<button
										type="button"
										onClick={() => onOpenArticle(article)}
										className="cursor-pointer text-left transition-colors hover:text-[#FF4D24]"
									>
										{article.title}
									</button>
								</h3>
								<p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
									{article.excerpt}
								</p>
							</div>

							<div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px] text-[#71717A]">
								<span className="truncate">{article.author}</span>
								<button
									type="button"
									onClick={() => onOpenArticle(article)}
									className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-[#D4D4D8] transition-colors hover:text-[#FF4D24]"
								>
									<span>Baca</span>
									<RiArrowRightUpLine className="h-3 w-3" aria-hidden="true" />
								</button>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}

/* ============================================================================
 * C. SHOWING TEAMS — 2 ARCHITECTURAL VARIANTS
 * ============================================================================ */

/** Variant 1 (Blok 21): 4-column executive/coordinator portrait grid */
export function TeamPortraitGridBlockView({ block }: { block: TeamPortraitGridBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="team-portrait-grid"
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="max-w-md text-xs leading-relaxed text-[#8E8E95] sm:text-sm">
						{block.subtitle}
					</p>
				</div>

				<div className="grid grid-cols-1 border-t border-l border-white/10 sm:grid-cols-2 lg:grid-cols-4">
					{block.members.map((member, idx) => (
						<article
							key={member.id}
							className="flex flex-col justify-between border-r border-b border-white/10 bg-[#0E0E11]"
						>
							<div>
								<div className="relative aspect-[4/5] w-full overflow-hidden border-b border-white/10 bg-[#131316]">
									{member.portrait ? (
										<ResilientImage
											src={member.portrait}
											alt={member.portraitAlt ?? member.name}
											title={member.name}
											className="h-full w-full"
										/>
									) : (
										<div className="font-display flex h-full w-full items-center justify-center text-3xl font-bold text-[#8E8E95]">
											{member.initials}
										</div>
									)}
									<span
										aria-hidden="true"
										className="absolute top-3 left-3 border border-white/20 bg-[#0B0B0C]/85 px-2 py-0.5 font-mono text-[11px] text-[#F4F4F0] tabular-nums"
									>
										{String(idx + 1).padStart(2, '0')}
									</span>
								</div>

								<div className="space-y-2.5 p-5">
									<p className="font-mono text-[11px] text-[#FF4D24]">{member.role}</p>
									<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
										{member.name}
									</h3>
									<p className="font-mono text-[11px] text-[#8E8E95]">{member.unit}</p>
									<p className="pt-1 text-xs leading-relaxed text-[#D4D4D8]">{member.bio}</p>
								</div>
							</div>

							<div className="space-y-1 border-t border-white/10 bg-[#0B0B0C] px-5 py-3.5 font-mono text-[11px]">
								<p className="text-[#8E8E95]">{member.focusArea}</p>
								<p className="truncate text-[#F4F4F0]">{member.contact}</p>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}

/** Variant 2 (Blok 22): Structured 2-column institutional team directory roster */
export function TeamDirectoryRosterBlockView({ block }: { block: TeamDirectoryRosterBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="team-directory-roster"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
						<p className="font-mono text-xs text-[#8E8E95]">{block.unitSummary}</p>
					</div>
					<p className="max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
						{block.subtitle}
					</p>
				</div>

				<ol className="grid grid-cols-1 border-t border-l border-white/10 lg:grid-cols-2">
					{block.members.map((member, idx) => (
						<li
							key={member.id}
							className="flex flex-col justify-between gap-4 border-r border-b border-white/10 bg-[#0B0B0C] p-6 transition-colors hover:bg-[#131316]"
						>
							<div className="flex items-start gap-4">
								<div
									aria-hidden="true"
									className="font-display flex h-12 w-12 shrink-0 flex-col items-center justify-center border border-white/15 bg-[#131316] text-sm font-bold text-[#F4F4F0]"
								>
									{member.initials}
								</div>

								<div className="min-w-0 space-y-1">
									<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
										<span className="text-[#FF4D24]">{String(idx + 1).padStart(2, '0')}.</span>{' '}
										{member.role}
									</p>
									<h3 className="font-display text-base font-bold text-[#F4F4F0] sm:text-lg">
										{member.name}
									</h3>
									<p className="font-mono text-[11px] text-[#A1A1AA]">{member.unit}</p>
								</div>
							</div>

							<p className="text-xs leading-relaxed text-[#D4D4D8]">{member.bio}</p>

							<div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px]">
								<span className="text-[#8E8E95]">{member.focusArea}</span>
								<span className="inline-flex items-center gap-1.5 text-[#F4F4F0]">
									<RiMailLine className="h-3 w-3 text-[#FF4D24]" aria-hidden="true" />
									<span>{member.contact}</span>
								</span>
							</div>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

/* ============================================================================
 * SHARED ARTICLE READER MODAL (for all 4 News/Article blocks)
 * ============================================================================ */

export function BlockArticleReaderModal({
	article,
	onClose,
	onNavigateArchive
}: {
	article: BlockNewsArticleItem | null;
	onClose: () => void;
	onNavigateArchive: () => void;
}) {
	useEffect(() => {
		if (!article) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onClose();
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [article, onClose]);

	if (!article) return null;

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={`Baca artikel: ${article.title}`}
			className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0C]/90 p-4 backdrop-blur-md sm:p-6"
			onClick={onClose}
		>
			<div
				className="flex max-h-[88vh] w-full max-w-2xl flex-col border border-white/15 bg-[#0E0E11] shadow-2xl"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
					<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
						<span className="text-[#FF4D24]">{article.category}</span>
						{' · '}
						{article.date}
						{' · '}
						{article.viewsLabel}
					</p>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup jendela baca artikel"
						className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
					{article.image && (
						<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
							<ResilientImage
								src={article.image}
								alt={article.imageAlt ?? article.title}
								title={article.title}
								className="h-full w-full"
							/>
						</div>
					)}

					<div className="space-y-2">
						<h2 className="font-display text-xl leading-snug font-bold text-[#F4F4F0] sm:text-2xl">
							{article.title}
						</h2>
						<p className="font-mono text-xs text-[#8E8E95]">
							{article.author} · {article.readTime}
						</p>
					</div>

					<div className="space-y-4 border-t border-white/10 pt-5 text-sm leading-[1.75] text-[#D4D4D8]">
						{article.body.map((paragraph, idx) => (
							<p key={idx}>{paragraph}</p>
						))}
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0C] px-6 py-4">
					<button
						type="button"
						onClick={() => {
							onClose();
							onNavigateArchive();
						}}
						className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
					>
						<span>Buka Halaman Berita &amp; Artikel</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>

					<button
						type="button"
						onClick={onClose}
						className="inline-flex h-9 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
					>
						Tutup
					</button>
				</div>
			</div>
		</div>
	);
}
