import { RiArrowRightUpLine, RiFullscreenLine } from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import {
	HeroEditorialBlock,
	HeroSplitBlock,
	MediaGalleryBlock,
	SplitFeatureBlock,
	StatementQuoteBlock
} from '../model.page-blocks-data';
import { ResilientImage } from '../resilient-image';

interface BlockNavProps {
	onNavigateRoute: (route: PortalRoute) => void;
}

export function HeroSplitBlockView({
	block,
	onNavigateRoute,
	headingAs = 'h1'
}: { block: HeroSplitBlock; headingAs?: 'h1' | 'h2' } & BlockNavProps) {
	const HeadingTag = headingAs;
	return (
		<section
			id={block.id}
			data-page-block="hero-split"
			className="bg-portal-bg relative border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				{/* Top architectural index strip */}
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-3.5 lg:px-10">
					<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
					<p className="text-portal-muted font-mono text-xs">{block.indexLabel}</p>
				</div>

				{/* 12-column architectural split */}
				<div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
					<div className="order-2 flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-8 lg:order-1 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-10">
						<div className="space-y-4">
							<p className="text-portal-fg-secondary max-w-md text-sm leading-relaxed">
								{block.description}
							</p>

							<dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
								{block.highlights.map((item) => (
									<div key={item.label} className="space-y-1">
										<dt className="text-portal-muted font-mono text-[11px]">{item.label}</dt>
										<dd className="font-display text-portal-fg text-sm font-bold tabular-nums sm:text-base">
											{item.value}
										</dd>
									</div>
								))}
							</dl>
						</div>

						<div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
							<button
								type="button"
								onClick={() => onNavigateRoute(block.primaryAction.targetRoute)}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
							>
								<span>{block.primaryAction.label}</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>

							{block.secondaryAction && (
								<button
									type="button"
									onClick={() => onNavigateRoute(block.secondaryAction!.targetRoute)}
									className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
								>
									<span>{block.secondaryAction.label}</span>
									<RiArrowRightUpLine
										className="text-portal-muted h-3.5 w-3.5"
										aria-hidden="true"
									/>
								</button>
							)}
						</div>
					</div>

					<div className="order-1 flex flex-col justify-between gap-6 px-6 py-8 lg:order-2 lg:col-span-7 lg:px-12 lg:py-10">
						<HeadingTag className="font-display text-[clamp(2rem,3.4vw,3.15rem)] leading-[1.03] font-bold tracking-[-0.035em] [text-wrap:balance]">
							<span className="text-portal-subtle">{block.mutedHeadline} </span>
							<span className="text-portal-fg">{block.primaryHeadline}</span>
						</HeadingTag>

						{block.image && (
							<div className="bg-portal-elevated aspect-[16/7] w-full overflow-hidden border border-white/10">
								<ResilientImage
									src={block.image}
									alt={block.imageAlt ?? block.primaryHeadline}
									title={block.primaryHeadline}
									className="h-full w-full"
									priority
								/>
							</div>
						)}
					</div>
				</div>

				{/* Crosshair architectural intersection */}
				<div className="relative border-t border-white/10">
					<div
						aria-hidden="true"
						className="bg-portal-bg pointer-events-none absolute top-0 left-[41.6667%] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center font-mono text-base font-light text-white/50 select-none lg:flex"
					>
						+
					</div>
				</div>
			</div>
		</section>
	);
}

export function HeroEditorialBlockView({
	block,
	onNavigateRoute,
	headingAs = 'h1'
}: { block: HeroEditorialBlock; headingAs?: 'h1' | 'h2' } & BlockNavProps) {
	const HeadingTag = headingAs;
	return (
		<section
			id={block.id}
			data-page-block="hero-editorial"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="bg-portal-elevated relative flex min-h-[420px] w-full flex-col justify-end overflow-hidden border-b border-white/10 sm:min-h-[460px] lg:min-h-[540px]">
					<div className="absolute inset-0">
						<ResilientImage
							src={block.image}
							alt={block.imageAlt}
							title={block.title}
							className="h-full w-full"
							priority
						/>
					</div>
					<div
						aria-hidden="true"
						className="from-portal-bg via-portal-bg/75 to-portal-bg/25 absolute inset-0 bg-gradient-to-t"
					/>

					<div className="relative z-10 mt-auto flex flex-col justify-end gap-5 px-6 pt-28 pb-8 sm:px-8 sm:pt-36 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pt-44 lg:pb-12">
						<div className="max-w-3xl space-y-3">
							<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
							<HeadingTag className="font-display text-portal-fg text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance]">
								{block.title}
							</HeadingTag>
							<p className="text-portal-fg-secondary max-w-2xl text-sm leading-relaxed sm:text-base">
								{block.summary}
							</p>
						</div>

						<button
							type="button"
							onClick={() => onNavigateRoute(block.primaryAction.targetRoute)}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-11 w-fit shrink-0 cursor-pointer items-center gap-2 px-5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>{block.primaryAction.label}</span>
							<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				</div>

				{/* 3-column inline fact strip */}
				<dl className="bg-portal-surface grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
					{block.facts.map((fact, idx) => (
						<div
							key={fact.label}
							className="flex items-baseline justify-between gap-4 px-6 py-4 lg:px-10"
						>
							<dt className="text-portal-muted font-mono text-xs">
								<span className="text-portal-accent mr-2 tabular-nums">0{idx + 1}.</span>
								{fact.label}
							</dt>
							<dd className="font-display text-portal-fg text-sm font-bold tabular-nums sm:text-base">
								{fact.value}
							</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}

export function SplitFeatureBlockView({
	block,
	onNavigateRoute
}: { block: SplitFeatureBlock } & BlockNavProps) {
	const mediaFirst = block.mediaPosition === 'left';

	return (
		<section
			id={block.id}
			data-page-block="split-feature"
			data-media-position={block.mediaPosition}
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
					{/* Media column */}
					<div
						className={`bg-portal-surface flex flex-col border-b border-white/10 lg:col-span-6 lg:border-b-0 ${
							mediaFirst ? 'lg:order-1 lg:border-r' : 'lg:order-2 lg:border-l'
						}`}
					>
						<div className="bg-portal-elevated aspect-[16/10] w-full flex-1 overflow-hidden lg:aspect-auto lg:min-h-[380px]">
							<ResilientImage
								src={block.image}
								alt={block.imageAlt}
								title={block.title}
								className="h-full w-full"
							/>
						</div>
						<p className="text-portal-muted border-t border-white/10 px-6 py-3.5 text-xs leading-relaxed lg:px-8">
							{block.imageCaption}
						</p>
					</div>

					{/* Narrative column */}
					<div
						className={`flex flex-col justify-between gap-7 px-6 py-10 lg:col-span-6 lg:px-12 lg:py-14 ${
							mediaFirst ? 'lg:order-2' : 'lg:order-1'
						}`}
					>
						<div className="space-y-5">
							<div className="flex items-center gap-2 font-mono text-xs">
								<span className="text-portal-accent tabular-nums">{block.indexLabel}</span>
								<span aria-hidden="true" className="text-portal-dim">
									·
								</span>
								<span className="text-portal-muted">{block.eyebrow}</span>
							</div>

							<h2 className="font-display text-portal-fg text-2xl leading-[1.12] font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
								{block.title}
							</h2>

							<div className="text-portal-fg-secondary max-w-[62ch] space-y-3.5 text-[15px] leading-relaxed">
								{block.paragraphs.map((paragraph, idx) => (
									<p key={idx}>{paragraph}</p>
								))}
							</div>

							{block.bullets.length > 0 && (
								<ul className="divide-y divide-white/10 border-y border-white/10 pt-1">
									{block.bullets.map((bullet, idx) => (
										<li
											key={idx}
											className="text-portal-fg-secondary flex items-baseline gap-3.5 py-3 text-sm"
										>
											<span className="text-portal-accent shrink-0 font-mono text-xs tabular-nums">
												0{idx + 1}.
											</span>
											<span className="leading-relaxed">{bullet}</span>
										</li>
									))}
								</ul>
							)}
						</div>

						{block.action && (
							<div>
								<button
									type="button"
									onClick={() => onNavigateRoute(block.action!.targetRoute)}
									className="bg-portal-elevated text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
								>
									<span>{block.action.label}</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}

export function StatementQuoteBlockView({ block }: { block: StatementQuoteBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="statement-quote"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
					<div className="space-y-6 lg:col-span-9">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<blockquote className="font-display text-portal-fg max-w-4xl text-2xl leading-[1.28] font-semibold tracking-[-0.025em] [text-wrap:balance] sm:text-[2rem]">
							&ldquo;{block.quote}&rdquo;
						</blockquote>
						<div className="text-portal-muted flex flex-wrap items-center gap-2 border-t border-white/10 pt-5 font-mono text-xs">
							<span className="text-portal-fg font-semibold">{block.speaker}</span>
							<span aria-hidden="true">·</span>
							<span className="text-portal-accent">{block.role}</span>
							<span aria-hidden="true">·</span>
							<span>{block.context}</span>
						</div>
					</div>

					{block.portrait && (
						<div className="lg:col-span-3 lg:flex lg:justify-end">
							<div className="bg-portal-elevated aspect-[3/4] w-40 overflow-hidden border border-white/15 sm:w-48">
								<ResilientImage
									src={block.portrait}
									alt={block.portraitAlt ?? block.speaker}
									title={block.speaker}
									className="h-full w-full"
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}

export function MediaGalleryBlockView({
	block,
	onOpenLightbox
}: {
	block: MediaGalleryBlock;
	onOpenLightbox: (item: MediaGalleryBlock['items'][number]) => void;
}) {
	return (
		<section
			id={block.id}
			data-page-block="media-gallery"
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

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
					{block.items.slice(0, 4).map((item, idx) => {
						const spanClass = idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
						return (
							<figure
								key={item.id}
								className={`group bg-portal-surface flex flex-col border border-white/10 ${spanClass}`}
							>
								<button
									type="button"
									onClick={() => onOpenLightbox(item)}
									aria-label={`Perbesar foto: ${item.title}`}
									className="bg-portal-elevated focus-visible:outline-portal-accent relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-white/10 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
								>
									<ResilientImage
										src={item.src}
										alt={item.alt}
										title={item.title}
										className="h-full w-full"
										imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
									/>
									<span
										aria-hidden="true"
										className="bg-portal-bg/85 text-portal-fg group-hover:border-portal-accent group-hover:text-portal-accent absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center border border-white/25 backdrop-blur-sm transition-colors"
									>
										<RiFullscreenLine className="h-4 w-4" />
									</span>
								</button>
								<figcaption className="flex flex-1 flex-col justify-between gap-2 p-5">
									<div className="space-y-1">
										<p className="text-portal-muted font-mono text-[11px]">
											<span className="text-portal-accent tabular-nums">0{idx + 1}</span>
											{' · '}
											{item.credit}
										</p>
										<h3 className="font-display text-portal-fg text-base font-bold">
											{item.title}
										</h3>
									</div>
									<p className="text-portal-fg-muted text-xs leading-relaxed">{item.caption}</p>
								</figcaption>
							</figure>
						);
					})}
				</div>
			</div>
		</section>
	);
}
