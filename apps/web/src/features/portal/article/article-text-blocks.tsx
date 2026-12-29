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
						<p className="font-mono text-xs text-[#FF4D24] tabular-nums">{block.indexLabel}</p>
					)}
					<HeadingTag
						className={`font-display leading-[1.15] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] ${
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
									? 'text-[17px] leading-[1.78] text-[#F4F4F0]'
									: 'text-[15.5px] leading-[1.8] text-[#D4D4D8]'
							} ${
								applyDropCap
									? 'first-letter:font-display first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-5xl first-letter:leading-[0.85] first-letter:font-bold first-letter:text-[#FF4D24]'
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
			className="my-2 border-y border-white/15 bg-[#0E0E11] px-6 py-8 sm:px-9 sm:py-10"
		>
			<blockquote className="font-display max-w-[62ch] text-xl leading-[1.4] font-medium tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
				&ldquo;{block.quote}&rdquo;
			</blockquote>
			<figcaption className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
				<span className="font-semibold text-[#F4F4F0]">{block.speaker}</span>
				<span aria-hidden="true">·</span>
				<span className="text-[#FF4D24]">{block.role}</span>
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
			className="border border-white/15 bg-[#111114] p-6 sm:p-7"
		>
			<div className="flex items-start gap-3.5">
				<Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]" aria-hidden="true" />
				<div className="min-w-0 flex-1 space-y-3">
					<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
					<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-xl">
						{block.title}
					</h3>
					<p className="max-w-[65ch] text-sm leading-relaxed text-[#D4D4D8]">{block.body}</p>

					{block.items && block.items.length > 0 && (
						<ul className="divide-y divide-white/10 border-t border-white/10 pt-2">
							{block.items.map((item, idx) => (
								<li key={item} className="flex items-baseline gap-3 py-2.5 text-sm text-[#D4D4D8]">
									<span className="shrink-0 font-mono text-xs text-[#FF4D24] tabular-nums">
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
				<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-xl">
					{block.title}
				</h3>
			)}

			<ListTag className="divide-y divide-white/10 border-y border-white/10">
				{block.items.map((item, idx) => (
					<li key={idx} className="flex items-baseline gap-4 py-3.5 text-sm">
						<span className="shrink-0 font-mono text-xs text-[#FF4D24] tabular-nums">
							{block.ordered ? `${String(idx + 1).padStart(2, '0')}.` : '—'}
						</span>
						<div className="min-w-0 flex-1 leading-relaxed text-[#D4D4D8]">
							{item.label && (
								<strong className="mr-1.5 font-semibold text-[#F4F4F0]">{item.label}:</strong>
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
				<span className="shrink-0 font-mono text-[11px] text-[#8E8E95]">{block.label}</span>
			)}
			<div className="h-px flex-1 bg-white/10" />
		</div>
	);
}
