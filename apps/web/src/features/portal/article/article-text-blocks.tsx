import { RiErrorWarningLine, RiInformationLine, RiScales3Line } from '@remixicon/react';
import type {
	ArticleCalloutBlock,
	ArticleDividerBlock,
	ArticleListBlock,
	ArticleQuoteBlock,
	ArticleTextBlock
} from '../model.article-blocks';

export function TextBlockView({ block }: { block: ArticleTextBlock }) {
	const HeadingTag = block.headingLevel === 3 ? 'h3' : 'h2';

	return (
		<div id={block.id} className="scroll-mt-24 space-y-5">
			{block.heading && (
				<div className="space-y-1.5 pt-2">
					{block.indexLabel && (
						<p className="text-portal-accent font-mono text-xs tabular-nums">{block.indexLabel}</p>
					)}
					<HeadingTag
						className={`font-display text-portal-fg leading-[1.15] font-bold tracking-[-0.025em] [text-wrap:balance] ${
							block.headingLevel === 3 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[1.85rem]'
						}`}
					>
						{block.heading}
					</HeadingTag>
				</div>
			)}

			<div className="max-w-[68ch] space-y-4">
				{block.paragraphs.map((paragraph, idx) => {
					const applyDropCap = Boolean(block.dropCap && idx === 0);
					return (
						<p
							key={idx}
							className={`${
								block.lead && idx === 0
									? 'text-portal-fg text-[17px] leading-[1.78]'
									: 'text-portal-fg-secondary text-[15.5px] leading-[1.8]'
							} ${
								applyDropCap
									? 'first-letter:font-display first-letter:text-portal-accent first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-5xl first-letter:leading-[0.85] first-letter:font-bold'
									: ''
							}`}
						>
							{paragraph}
						</p>
					);
				})}
			</div>
		</div>
	);
}

export function QuoteBlockView({ block }: { block: ArticleQuoteBlock }) {
	return (
		<figure
			id={block.id}
			className="bg-portal-surface my-2 border-y border-white/15 px-6 py-8 sm:px-9 sm:py-10"
		>
			<blockquote className="font-display text-portal-fg max-w-[62ch] text-xl leading-[1.4] font-medium tracking-[-0.02em] sm:text-2xl">
				&ldquo;{block.quote}&rdquo;
			</blockquote>
			<figcaption className="text-portal-muted mt-5 flex flex-wrap items-center gap-2 font-mono text-xs">
				<span className="text-portal-fg font-semibold">{block.speaker}</span>
				<span aria-hidden="true">·</span>
				<span className="text-portal-accent">{block.role}</span>
				{block.institution && (
					<>
						<span aria-hidden="true">·</span>
						<span>{block.institution}</span>
					</>
				)}
			</figcaption>
		</figure>
	);
}

export function CalloutBlockView({ block }: { block: ArticleCalloutBlock }) {
	const Icon =
		block.tone === 'legal'
			? RiScales3Line
			: block.tone === 'notice'
				? RiErrorWarningLine
				: RiInformationLine;

	return (
		<aside
			id={block.id}
			aria-label={block.title}
			className="bg-portal-surface-hover border border-white/15 p-6 sm:p-7"
		>
			<div className="flex items-start gap-3.5">
				<Icon className="text-portal-accent mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
				<div className="min-w-0 flex-1 space-y-3">
					<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
					<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl">
						{block.title}
					</h3>
					<p className="text-portal-fg-secondary max-w-[65ch] text-sm leading-relaxed">
						{block.body}
					</p>

					{block.items && block.items.length > 0 && (
						<ul className="divide-y divide-white/10 border-t border-white/10 pt-2">
							{block.items.map((item, idx) => (
								<li
									key={item}
									className="text-portal-fg-secondary flex items-baseline gap-3 py-2.5 text-sm"
								>
									<span className="text-portal-accent shrink-0 font-mono text-xs tabular-nums">
										0{idx + 1}.
									</span>
									<span className="leading-relaxed">{item}</span>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</aside>
	);
}

export function ListBlockView({ block }: { block: ArticleListBlock }) {
	const ListTag = block.ordered ? 'ol' : 'ul';

	return (
		<div id={block.id} className="scroll-mt-24 space-y-4">
			{block.title && (
				<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl">
					{block.title}
				</h3>
			)}

			<ListTag className="divide-y divide-white/10 border-y border-white/10">
				{block.items.map((item, idx) => (
					<li key={idx} className="flex items-baseline gap-4 py-3.5 text-sm">
						<span className="text-portal-accent shrink-0 font-mono text-xs tabular-nums">
							{block.ordered ? `${String(idx + 1).padStart(2, '0')}.` : '—'}
						</span>
						<div className="text-portal-fg-secondary min-w-0 flex-1 leading-relaxed">
							{item.label && (
								<strong className="text-portal-fg mr-1.5 font-semibold">{item.label}:</strong>
							)}
							<span>{item.text}</span>
						</div>
					</li>
				))}
			</ListTag>
		</div>
	);
}

export function DividerBlockView({ block }: { block: ArticleDividerBlock }) {
	return (
		<div id={block.id} className="flex items-center gap-4 py-2" role="separator">
			<div className="h-px flex-1 bg-white/10" />
			{block.label && (
				<span className="text-portal-muted shrink-0 font-mono text-[11px]">{block.label}</span>
			)}
			<div className="h-px flex-1 bg-white/10" />
		</div>
	);
}
