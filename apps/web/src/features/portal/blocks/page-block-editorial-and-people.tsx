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
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* Left metadata rail */}
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:pr-10 lg:pb-0">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
							<dl className="divide-y divide-white/10 border-y border-white/10">
								{block.metaItems.map((item) => (
									<div key={item.label} className="space-y-1 py-3">
										<dt className="text-portal-subtle font-mono text-[11px]">{item.label}</dt>
										<dd className="text-portal-fg-secondary text-xs font-medium">{item.value}</dd>
									</div>
								))}
							</dl>
						</div>
						<p className="text-portal-subtle font-mono text-[11px] leading-relaxed">
							{block.footnote}
						</p>
					</div>

					{/* Right reading column (optimal 65ch typographic measure) */}
					<div className="lg:col-span-8 lg:pl-4">
						<div className="max-w-[65ch] space-y-6">
							<h2 className="font-display text-portal-fg text-2xl leading-[1.12] font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-portal-fg text-base leading-[1.7] font-medium sm:text-lg">
								{block.lead}
							</p>
							<div className="text-portal-fg-secondary space-y-4 border-t border-white/10 pt-6 text-[15px] leading-[1.75]">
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				{/* Header band */}
				<div className="border-b border-white/10 px-6 py-10 lg:px-10 lg:py-12">
					<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
					<h2 className="font-display mt-3 max-w-4xl text-2xl leading-[1.1] font-bold tracking-[-0.03em] [text-wrap:balance] sm:text-[2.15rem]">
						<span className="text-portal-subtle">{block.mutedHeadline} </span>
						<span className="text-portal-fg">{block.primaryHeadline}</span>
					</h2>
				</div>

				{/* Balanced dual-column text grid */}
				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
					<article className="space-y-4 px-6 py-9 lg:px-10 lg:py-12">
						<h3 className="text-portal-fg font-mono text-xs font-semibold">
							<span className="text-portal-accent mr-2 tabular-nums">01.</span>
							{block.leftColumnTitle}
						</h3>
						<div className="text-portal-fg-secondary max-w-[60ch] space-y-4 text-[15px] leading-[1.75]">
							{block.leftParagraphs.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
						</div>
					</article>

					<article className="space-y-4 px-6 py-9 lg:px-10 lg:py-12">
						<h3 className="text-portal-fg font-mono text-xs font-semibold">
							<span className="text-portal-accent mr-2 tabular-nums">02.</span>
							{block.rightColumnTitle}
						</h3>
						<div className="text-portal-fg-secondary max-w-[60ch] space-y-4 text-[15px] leading-[1.75]">
							{block.rightParagraphs.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
						</div>
					</article>
				</div>

				{/* Concise bottom takeaway strip */}
				<div className="bg-portal-bg border-t border-white/10 px-6 py-5 lg:px-10">
					<div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
						<span className="text-portal-accent shrink-0 font-mono text-xs font-semibold whitespace-nowrap">
							{block.takeawayLabel}
						</span>
						<p className="text-portal-fg text-sm leading-relaxed">{block.takeawayText}</p>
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
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 border-b border-white/10 pb-6">
					<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
					<h2 className="font-display text-portal-fg mt-2 text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
						{block.title}
					</h2>
				</div>

				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* 8-column structured prose */}
					<div className="divide-y divide-white/10 lg:col-span-8">
						{block.sections.map((section, idx) => (
							<div key={section.index} className={`space-y-2.5 ${idx === 0 ? 'pb-7' : 'py-7'}`}>
								<h3 className="font-display text-portal-fg flex items-baseline gap-3 text-lg font-bold">
									<span className="text-portal-accent font-mono text-xs font-semibold tabular-nums">
										{section.index}.
									</span>
									<span>{section.heading}</span>
								</h3>
								<p className="text-portal-fg-secondary max-w-[65ch] text-[15px] leading-[1.75] sm:pl-7">
									{section.body}
								</p>
							</div>
						))}
					</div>

					{/* 4-column reference annotation box */}
					<aside
						aria-label={block.sidebarTitle}
						className="bg-portal-surface h-fit border border-white/10 p-6 lg:col-span-4"
					>
						<p className="text-portal-fg border-b border-white/10 pb-3 font-mono text-xs font-semibold">
							{block.sidebarTitle}
						</p>
						<dl className="divide-y divide-white/10">
							{block.notes.map((note) => (
								<div key={note.label} className="space-y-1 py-3.5 last:pb-0">
									<dt className="text-portal-muted font-mono text-[11px]">{note.label}</dt>
									<dd className="text-portal-fg text-xs leading-relaxed font-medium">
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="text-portal-muted max-w-md text-xs leading-relaxed sm:text-sm">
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
								<span className="text-portal-accent font-mono text-sm font-semibold tabular-nums">
									{item.number}
								</span>
								<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
									{item.heading}
								</h3>
							</div>

							<p className="text-portal-fg-secondary max-w-[64ch] text-sm leading-[1.75] lg:col-span-6">
								{item.paragraph}
							</p>

							<div className="lg:col-span-2 lg:text-right">
								<span className="text-portal-muted font-mono text-[11px]">{item.tag}</span>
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
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-8 sm:flex-row sm:items-end lg:px-10">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							{block.modeLabel} · {block.eyebrow}
						</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigateRoute(block.archiveRoute)}
						className="bg-portal-elevated text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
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
								className="group bg-portal-elevated relative aspect-[16/9] w-full cursor-pointer overflow-hidden border-b border-white/10 text-left"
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
								<p className="text-portal-muted font-mono text-xs tabular-nums">
									<span className="text-portal-accent">{lead.category}</span>
									{' · '}
									{lead.date}
									{' · '}
									{lead.readTime}
								</p>
								<h3 className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em] sm:text-2xl">
									<button
										type="button"
										onClick={() => onOpenArticle(lead)}
										className="hover:text-portal-accent cursor-pointer text-left transition-colors"
									>
										{lead.title}
									</button>
								</h3>
								<p className="text-portal-fg-secondary max-w-[62ch] text-sm leading-relaxed">
									{lead.excerpt}
								</p>
							</div>

							<div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
								<span className="text-portal-muted font-mono text-[11px]">{lead.author}</span>
								<button
									type="button"
									onClick={() => onOpenArticle(lead)}
									className="text-portal-fg hover:text-portal-accent inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-semibold whitespace-nowrap transition-colors"
								>
									<span>Baca Selengkapnya</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					</article>

					{/* 3 side recent articles */}
					<div className="bg-portal-surface flex flex-col divide-y divide-white/10 lg:col-span-5">
						{block.sideArticles.map((article, idx) => (
							<article
								key={article.id}
								className="flex flex-1 flex-col justify-between gap-3 px-6 py-6 transition-colors hover:bg-white/[0.02] lg:px-8"
							>
								<div className="space-y-2">
									<p className="text-portal-muted font-mono text-[11px] tabular-nums">
										<span className="text-portal-accent">0{idx + 1}</span>
										{' · '}
										<span className="text-portal-fg">{article.category}</span>
										{' · '}
										{article.date}
									</p>
									<h3 className="font-display text-portal-fg text-base leading-snug font-bold">
										<button
											type="button"
											onClick={() => onOpenArticle(article)}
											className="hover:text-portal-accent cursor-pointer text-left transition-colors"
										>
											{article.title}
										</button>
									</h3>
									<p className="text-portal-fg-muted line-clamp-2 text-xs leading-relaxed">
										{article.excerpt}
									</p>
								</div>

								<div className="text-portal-subtle flex items-center justify-between gap-2 pt-1 font-mono text-[11px]">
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							{block.modeLabel} · {block.eyebrow}
						</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigateRoute(block.archiveRoute)}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Indeks Berita</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 border-t border-l border-white/10 md:grid-cols-3">
					{block.articles.slice(0, 3).map((article) => (
						<article
							key={article.id}
							className="group bg-portal-bg flex flex-col justify-between border-r border-b border-white/10"
						>
							<div>
								{article.image && (
									<button
										type="button"
										onClick={() => onOpenArticle(article)}
										aria-label={`Buka artikel: ${article.title}`}
										className="bg-portal-elevated block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-white/10 text-left"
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
									<p className="text-portal-muted font-mono text-[11px] tabular-nums">
										<span className="text-portal-accent">{article.category}</span>
										{' · '}
										{article.date}
										{' · '}
										{article.readTime}
									</p>
									<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
										<button
											type="button"
											onClick={() => onOpenArticle(article)}
											className="hover:text-portal-accent cursor-pointer text-left transition-colors"
										>
											{article.title}
										</button>
									</h3>
									<p className="text-portal-fg-muted line-clamp-3 text-xs leading-relaxed">
										{article.excerpt}
									</p>
								</div>
							</div>

							<div className="flex items-center justify-between gap-2 border-t border-white/10 px-6 py-4">
								<span className="text-portal-subtle truncate font-mono text-[11px]">
									{article.author}
								</span>
								<button
									type="button"
									onClick={() => onOpenArticle(article)}
									className="text-portal-fg hover:text-portal-accent inline-flex shrink-0 cursor-pointer items-center gap-1 font-mono text-xs font-semibold whitespace-nowrap transition-colors"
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
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* Left editorial intro */}
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:pr-10 lg:pb-0">
						<div className="space-y-4">
							<p className="text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
								<RiFireLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>{block.eyebrow}</span>
							</p>
							<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-portal-fg-muted text-sm leading-relaxed">{block.summary}</p>
						</div>

						<div className="space-y-4 border-t border-white/10 pt-5">
							<p className="text-portal-muted font-mono text-xs">{block.periodLabel}</p>
							<button
								type="button"
								onClick={() => onNavigateRoute(block.archiveRoute)}
								className="bg-portal-elevated text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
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
										<span className="font-display text-portal-accent text-2xl leading-none font-bold tabular-nums sm:text-3xl">
											{String(idx + 1).padStart(2, '0')}
										</span>
										<div className="space-y-1.5">
											<p className="text-portal-muted font-mono text-[11px] tabular-nums">
												<span className="text-portal-fg">{article.category}</span>
												{' · '}
												{article.date}
												{' · '}
												{article.author}
											</p>
											<h3 className="font-display text-portal-fg group-hover:text-portal-accent text-base leading-snug font-bold transition-colors sm:text-lg">
												{article.title}
											</h3>
										</div>
									</div>

									<div className="flex shrink-0 items-center justify-between gap-3 pl-10 sm:flex-col sm:items-end sm:pl-0">
										<span className="text-portal-fg-secondary font-mono text-xs font-semibold whitespace-nowrap tabular-nums">
											{article.viewsLabel}
										</span>
										<span className="text-portal-subtle group-hover:text-portal-fg inline-flex items-center gap-1 font-mono text-[11px]">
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent inline-flex items-center gap-1.5 font-mono text-xs">
							<RiNewspaperLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>{block.eyebrow}</span>
						</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>

					<div className="flex shrink-0 flex-wrap items-center gap-2">
						<div
							role="group"
							aria-label="Urutan tampilan arus berita"
							className="bg-portal-bg flex items-center border border-white/15 p-0.5"
						>
							<button
								type="button"
								aria-pressed={mode === 'recent'}
								onClick={() => setMode('recent')}
								className={`h-8 cursor-pointer px-3 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
									mode === 'recent'
										? 'bg-portal-accent text-portal-bg font-semibold'
										: 'text-portal-fg-muted hover:text-portal-fg'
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
										? 'bg-portal-accent text-portal-bg font-semibold'
										: 'text-portal-fg-muted hover:text-portal-fg'
								}`}
							>
								Populer
							</button>
						</div>

						<button
							type="button"
							onClick={() => onNavigateRoute(block.archiveRoute)}
							className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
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
							className="group bg-portal-bg hover:bg-portal-elevated flex flex-col justify-between gap-3 border-r border-b border-white/10 p-6 transition-colors"
						>
							<div className="space-y-2">
								<div className="text-portal-muted flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
									<span>
										<span className="text-portal-accent">{String(idx + 1).padStart(2, '0')}</span>
										{' · '}
										<span className="text-portal-fg">{article.category}</span>
										{' · '}
										{article.date}
									</span>
									<span>{mode === 'popular' ? article.viewsLabel : article.readTime}</span>
								</div>

								<h3 className="font-display text-portal-fg text-base leading-snug font-bold">
									<button
										type="button"
										onClick={() => onOpenArticle(article)}
										className="hover:text-portal-accent cursor-pointer text-left transition-colors"
									>
										{article.title}
									</button>
								</h3>
								<p className="text-portal-fg-muted line-clamp-2 text-xs leading-relaxed">
									{article.excerpt}
								</p>
							</div>

							<div className="text-portal-subtle flex items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px]">
								<span className="truncate">{article.author}</span>
								<button
									type="button"
									onClick={() => onOpenArticle(article)}
									className="text-portal-fg-secondary hover:text-portal-accent inline-flex cursor-pointer items-center gap-1 whitespace-nowrap transition-colors"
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
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="text-portal-muted max-w-md text-xs leading-relaxed sm:text-sm">
						{block.subtitle}
					</p>
				</div>

				<div className="grid grid-cols-1 border-t border-l border-white/10 sm:grid-cols-2 lg:grid-cols-4">
					{block.members.map((member, idx) => (
						<article
							key={member.id}
							className="bg-portal-surface flex flex-col justify-between border-r border-b border-white/10"
						>
							<div>
								<div className="bg-portal-elevated relative aspect-[4/5] w-full overflow-hidden border-b border-white/10">
									{member.portrait ? (
										<ResilientImage
											src={member.portrait}
											alt={member.portraitAlt ?? member.name}
											title={member.name}
											className="h-full w-full"
										/>
									) : (
										<div className="font-display text-portal-muted flex h-full w-full items-center justify-center text-3xl font-bold">
											{member.initials}
										</div>
									)}
									<span
										aria-hidden="true"
										className="bg-portal-bg/85 text-portal-fg absolute top-3 left-3 border border-white/20 px-2 py-0.5 font-mono text-[11px] tabular-nums"
									>
										{String(idx + 1).padStart(2, '0')}
									</span>
								</div>

								<div className="space-y-2.5 p-5">
									<p className="text-portal-accent font-mono text-[11px]">{member.role}</p>
									<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
										{member.name}
									</h3>
									<p className="text-portal-muted font-mono text-[11px]">{member.unit}</p>
									<p className="text-portal-fg-secondary pt-1 text-xs leading-relaxed">
										{member.bio}
									</p>
								</div>
							</div>

							<div className="bg-portal-bg space-y-1 border-t border-white/10 px-5 py-3.5 font-mono text-[11px]">
								<p className="text-portal-muted">{member.focusArea}</p>
								<p className="text-portal-fg truncate">{member.contact}</p>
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
						<p className="text-portal-muted font-mono text-xs">{block.unitSummary}</p>
					</div>
					<p className="text-portal-fg-muted max-w-md text-xs leading-relaxed sm:text-sm">
						{block.subtitle}
					</p>
				</div>

				<ol className="grid grid-cols-1 border-t border-l border-white/10 lg:grid-cols-2">
					{block.members.map((member, idx) => (
						<li
							key={member.id}
							className="bg-portal-bg hover:bg-portal-elevated flex flex-col justify-between gap-4 border-r border-b border-white/10 p-6 transition-colors"
						>
							<div className="flex items-start gap-4">
								<div
									aria-hidden="true"
									className="font-display bg-portal-elevated text-portal-fg flex h-12 w-12 shrink-0 flex-col items-center justify-center border border-white/15 text-sm font-bold"
								>
									{member.initials}
								</div>

								<div className="min-w-0 space-y-1">
									<p className="text-portal-muted font-mono text-[11px] tabular-nums">
										<span className="text-portal-accent">{String(idx + 1).padStart(2, '0')}.</span>{' '}
										{member.role}
									</p>
									<h3 className="font-display text-portal-fg text-base font-bold sm:text-lg">
										{member.name}
									</h3>
									<p className="text-portal-fg-muted font-mono text-[11px]">{member.unit}</p>
								</div>
							</div>

							<p className="text-portal-fg-secondary text-xs leading-relaxed">{member.bio}</p>

							<div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[11px]">
								<span className="text-portal-muted">{member.focusArea}</span>
								<span className="text-portal-fg inline-flex items-center gap-1.5">
									<RiMailLine className="text-portal-accent h-3 w-3" aria-hidden="true" />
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
			className="bg-portal-bg/90 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md sm:p-6"
			onClick={onClose}
		>
			<div
				className="bg-portal-surface flex max-h-[88vh] w-full max-w-2xl flex-col border border-white/15 shadow-2xl"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
					<p className="text-portal-muted font-mono text-xs tabular-nums">
						<span className="text-portal-accent">{article.category}</span>
						{' · '}
						{article.date}
						{' · '}
						{article.viewsLabel}
					</p>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup jendela baca artikel"
						className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 transition-colors"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
					{article.image && (
						<div className="bg-portal-elevated aspect-[16/9] w-full overflow-hidden border border-white/10">
							<ResilientImage
								src={article.image}
								alt={article.imageAlt ?? article.title}
								title={article.title}
								className="h-full w-full"
							/>
						</div>
					)}

					<div className="space-y-2">
						<h2 className="font-display text-portal-fg text-xl leading-snug font-bold sm:text-2xl">
							{article.title}
						</h2>
						<p className="text-portal-muted font-mono text-xs">
							{article.author} · {article.readTime}
						</p>
					</div>

					<div className="text-portal-fg-secondary space-y-4 border-t border-white/10 pt-5 text-sm leading-[1.75]">
						{article.body.map((paragraph, idx) => (
							<p key={idx}>{paragraph}</p>
						))}
					</div>
				</div>

				<div className="bg-portal-bg flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
					<button
						type="button"
						onClick={() => {
							onClose();
							onNavigateArchive();
						}}
						className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-9 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Buka Halaman Berita &amp; Artikel</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>

					<button
						type="button"
						onClick={onClose}
						className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium transition-colors hover:border-white/40"
					>
						Tutup
					</button>
				</div>
			</div>
		</div>
	);
}
