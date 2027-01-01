import { RiErrorWarningLine, RiInformationLine, RiScales3Line } from '@remixicon/react';
import type {
	ArticleCalloutBlock,
	ArticleDividerBlock,
	ArticleListBlock,
	ArticleQuoteBlock,
	ArticleTextBlock
} from '../model.blocks';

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

			<div
				className={`text-portal-fg-secondary [&_a]:text-portal-accent [&_h2]:font-display [&_h2]:text-portal-fg [&_h3]:font-display [&_h3]:text-portal-fg [&_strong]:text-portal-fg max-w-[68ch] space-y-4 text-[15.5px] leading-[1.8] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-white/20 [&_blockquote]:pl-5 [&_blockquote]:italic [&_h2]:pt-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h3]:pt-1 [&_h3]:text-xl [&_h3]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc ${
					block.lead
						? '[&>p:first-child]:text-portal-fg [&>p:first-child]:text-[17px] [&>p:first-child]:leading-[1.78]'
						: ''
				} ${
					block.dropCap
						? '[&>p:first-child]:first-letter:font-display [&>p:first-child]:first-letter:text-portal-accent [&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mt-1 [&>p:first-child]:first-letter:mr-3 [&>p:first-child]:first-letter:text-5xl [&>p:first-child]:first-letter:leading-[0.85] [&>p:first-child]:first-letter:font-bold'
						: ''
				}`}
				// Backend sanitizes text block HTML content against an allowlist before returning it.
				dangerouslySetInnerHTML={{ __html: block.content }}
			/>
		</div>
	);
}

export function QuoteBlockView({ block }: { block: ArticleQuoteBlock }) {
	return (
		<figure
			id={block.id}
			className="bg-portal-surface my-2 border-y border-white/15 px-6 py-8 sm:px-9 sm:py-10"
		>
			<blockquote
				className="font-display text-portal-fg [&_a]:text-portal-accent max-w-[62ch] space-y-2 text-xl leading-[1.4] font-medium tracking-[-0.02em] sm:text-2xl [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
				// Backend sanitizes quote HTML content against an allowlist before returning it.
				dangerouslySetInnerHTML={{ __html: block.quote }}
			/>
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
					<div
						className="text-portal-fg-secondary [&_a]:text-portal-accent [&_strong]:text-portal-fg max-w-[65ch] space-y-2 text-sm leading-relaxed [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
						// Backend sanitizes callout body HTML content against an allowlist before returning it.
						dangerouslySetInnerHTML={{ __html: block.body }}
					/>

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
