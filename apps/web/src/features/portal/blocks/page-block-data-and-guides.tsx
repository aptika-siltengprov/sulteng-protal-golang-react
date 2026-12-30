import { useState } from 'react';
import {
	RiArrowRightUpLine,
	RiCheckLine,
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiDownloadLine,
	RiFileExcel2Line,
	RiFileTextLine
} from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import {
	AccordionFaqBlock,
	CardGridBlock,
	CtaBannerBlock,
	DataTableBlock,
	DocumentListBlock,
	MetricStripBlock,
	ProcessStepsBlock
} from '../model.page-blocks-data';
import { generateCsvContent } from '../model';

function triggerDownload(filename: string, content: string, mime: string) {
	const blob = new Blob([content], { type: mime });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MetricStripBlockView({ block }: { block: MetricStripBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="metric-strip"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-2 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-baseline lg:px-10">
					<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
					<h2 className="font-display text-portal-fg text-base font-bold sm:text-lg">
						{block.title}
					</h2>
				</div>

				<dl className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
					{block.metrics.map((metric, idx) => (
						<div
							key={metric.label}
							className={`flex flex-col justify-between gap-3 px-6 py-8 lg:px-8 lg:py-10 ${
								idx >= 2 ? 'sm:border-t sm:border-white/10 lg:border-t-0' : ''
							} ${idx % 2 === 1 ? 'sm:border-l sm:border-white/10 lg:border-l-0' : ''}`}
						>
							<p className="text-portal-subtle font-mono text-[11px] tabular-nums">0{idx + 1}</p>
							<dd className="font-display text-portal-fg text-[clamp(2rem,3vw,2.75rem)] leading-none font-bold tracking-[-0.03em] tabular-nums">
								{metric.value}
							</dd>
							<div className="space-y-1 pt-1">
								<dt className="text-portal-fg text-sm font-semibold">{metric.label}</dt>
								<p className="text-portal-muted text-xs leading-relaxed">{metric.detail}</p>
							</div>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}

export function CardGridBlockView({ block }: { block: CardGridBlock }) {
	const gridCols = block.columns === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';

	return (
		<section
			id={block.id}
			data-page-block="card-grid"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-10 lg:flex-row lg:items-end lg:px-10">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-portal-fg max-w-2xl text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="text-portal-muted max-w-md text-sm leading-relaxed">{block.subtitle}</p>
				</div>

				<div
					className={`grid grid-cols-1 divide-y divide-white/10 ${gridCols} lg:divide-x lg:divide-y-0`}
				>
					{block.cards.map((card) => (
						<article
							key={card.index}
							className="bg-portal-bg hover:bg-portal-surface-hover flex flex-col justify-between gap-6 p-6 transition-colors lg:p-8"
						>
							<div className="space-y-4">
								<p className="text-portal-accent font-mono text-xs tabular-nums">{card.index}.</p>
								<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
									{card.title}
								</h3>
								<p className="text-portal-fg-secondary text-sm leading-relaxed">{card.body}</p>
							</div>
							<p className="text-portal-muted border-t border-white/10 pt-4 font-mono text-xs">
								{card.meta}
							</p>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}

export function ProcessStepsBlockView({ block }: { block: ProcessStepsBlock }) {
	return (
		<section
			id={block.id}
			data-page-block="process-steps"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-portal-fg max-w-2xl text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="text-portal-muted max-w-md text-sm leading-relaxed">{block.subtitle}</p>
				</div>

				<ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
					{block.steps.map((step) => (
						<li
							key={step.number}
							className="bg-portal-bg flex flex-col justify-between gap-5 border border-white/10 p-6"
						>
							<div className="space-y-4">
								<div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3">
									<span className="font-display text-portal-accent text-2xl font-bold tabular-nums">
										{step.number}
									</span>
									<span className="text-portal-muted font-mono text-[11px]">{step.duration}</span>
								</div>
								<h3 className="font-display text-portal-fg text-base font-bold sm:text-lg">
									{step.title}
								</h3>
								<p className="text-portal-fg-secondary text-sm leading-relaxed">
									{step.description}
								</p>
							</div>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

export function DataTableBlockView({ block }: { block: DataTableBlock }) {
	const [downloaded, setDownloaded] = useState(false);

	const handleExportCsv = () => {
		const headers = block.columns.map((c) => c.label);
		const rows = block.rows.map((r) => block.columns.map((c) => r[c.key] ?? ''));
		if (block.footerRow) {
			rows.push(block.columns.map((c) => block.footerRow?.[c.key] ?? ''));
		}
		const csv = generateCsvContent(headers, rows);
		triggerDownload(block.csvFilename, csv, 'text/csv;charset=utf-8');
		setDownloaded(true);
		window.setTimeout(() => setDownloaded(false), 2200);
	};

	return (
		<section
			id={block.id}
			data-page-block="data-table"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="bg-portal-surface border border-white/10">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-end">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
							<h2 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em] sm:text-2xl">
								{block.title}
							</h2>
							<p className="text-portal-muted text-xs sm:text-sm">{block.subtitle}</p>
						</div>

						<button
							type="button"
							onClick={handleExportCsv}
							className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-2 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							{downloaded ? (
								<>
									<RiCheckLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
									<span>CSV Diunduh</span>
								</>
							) : (
								<>
									<RiFileExcel2Line className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
									<span>Unduh CSV</span>
								</>
							)}
						</button>
					</div>

					<div className="w-full overflow-x-auto">
						<table className="w-full min-w-[600px] border-collapse text-left text-sm">
							<thead>
								<tr className="bg-portal-elevated border-b border-white/10">
									{block.columns.map((col) => (
										<th
											key={col.key}
											scope="col"
											className={`text-portal-fg-muted px-6 py-3.5 font-mono text-xs font-semibold ${
												col.align === 'right'
													? 'text-right'
													: col.align === 'center'
														? 'text-center'
														: 'text-left'
											}`}
										>
											{col.label}
										</th>
									))}
								</tr>
							</thead>
							<tbody className="bg-portal-bg divide-y divide-white/10">
								{block.rows.map((row, rIdx) => (
									<tr key={rIdx} className="hover:bg-portal-surface-hover transition-colors">
										{block.columns.map((col, cIdx) => (
											<td
												key={col.key}
												className={`px-6 py-4 ${
													cIdx === 0 ? 'text-portal-fg font-medium' : 'text-portal-fg-secondary'
												} ${col.numeric ? 'font-mono tabular-nums' : ''} ${
													col.align === 'right'
														? 'text-right'
														: col.align === 'center'
															? 'text-center'
															: 'text-left'
												}`}
											>
												{row[col.key] ?? '—'}
											</td>
										))}
									</tr>
								))}
							</tbody>
							{block.footerRow && (
								<tfoot>
									<tr className="bg-portal-elevated text-portal-fg border-t border-white/15 font-semibold">
										{block.columns.map((col) => (
											<td
												key={col.key}
												className={`px-6 py-4 ${
													col.numeric ? 'text-portal-accent font-mono tabular-nums' : ''
												} ${
													col.align === 'right'
														? 'text-right'
														: col.align === 'center'
															? 'text-center'
															: 'text-left'
												}`}
											>
												{block.footerRow?.[col.key] ?? ''}
											</td>
										))}
									</tr>
								</tfoot>
							)}
						</table>
					</div>

					<div className="text-portal-muted border-t border-white/10 px-6 py-3.5 font-mono text-xs">
						{block.sourceNote}
					</div>
				</div>
			</div>
		</section>
	);
}

export function AccordionFaqBlockView({ block }: { block: AccordionFaqBlock }) {
	const [openIds, setOpenIds] = useState<string[]>(block.items[0] ? [block.items[0].id] : []);

	const toggleItem = (id: string) => {
		setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
	};

	const allOpen = openIds.length === block.items.length && block.items.length > 0;

	return (
		<section
			id={block.id}
			data-page-block="accordion-faq"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-10 lg:col-span-4 lg:border-r lg:border-b-0 lg:px-10 lg:py-14">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
							<h2 className="font-display text-portal-fg text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-portal-muted text-sm leading-relaxed">{block.summary}</p>
						</div>

						<div className="space-y-4 border-t border-white/10 pt-5">
							<p className="text-portal-fg-muted text-xs leading-relaxed">{block.contactNote}</p>
							<button
								type="button"
								onClick={() => setOpenIds(allOpen ? [] : block.items.map((item) => item.id))}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 cursor-pointer items-center border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
							>
								{allOpen ? 'Tutup Semua Jawaban' : 'Buka Semua Jawaban'}
							</button>
						</div>
					</div>

					<div className="divide-y divide-white/10 lg:col-span-8">
						{block.items.map((item, idx) => {
							const isOpen = openIds.includes(item.id);
							return (
								<div key={item.id} className="bg-portal-bg">
									<button
										type="button"
										aria-expanded={isOpen}
										onClick={() => toggleItem(item.id)}
										className="hover:bg-portal-surface-hover focus-visible:outline-portal-accent flex w-full cursor-pointer items-start justify-between gap-4 px-6 py-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] lg:px-10"
									>
										<div className="flex items-baseline gap-4">
											<span className="text-portal-accent shrink-0 font-mono text-xs tabular-nums">
												0{idx + 1}.
											</span>
											<span className="font-display text-portal-fg text-base leading-snug font-bold sm:text-lg">
												{item.question}
											</span>
										</div>
										{isOpen ? (
											<RiArrowUpSLine
												className="text-portal-accent mt-1 h-4 w-4 shrink-0"
												aria-hidden="true"
											/>
										) : (
											<RiArrowDownSLine
												className="text-portal-muted mt-1 h-4 w-4 shrink-0"
												aria-hidden="true"
											/>
										)}
									</button>

									{isOpen && (
										<div className="bg-portal-surface text-portal-fg-secondary border-t border-white/5 px-6 py-5 pl-14 text-sm leading-relaxed lg:px-10 lg:pl-[4.75rem]">
											<p className="max-w-[66ch]">{item.answer}</p>
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}

export function DocumentListBlockView({ block }: { block: DocumentListBlock }) {
	const [expandedId, setExpandedId] = useState<string | null>(null);
	const [downloadedId, setDownloadedId] = useState<string | null>(null);

	const handleDownload = (doc: DocumentListBlock['documents'][number]) => {
		const mime = doc.format === 'CSV' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8';
		triggerDownload(doc.filename, doc.content, mime);
		setDownloadedId(doc.id);
		window.setTimeout(() => {
			setDownloadedId((curr) => (curr === doc.id ? null : curr));
		}, 2200);
	};

	return (
		<section
			id={block.id}
			data-page-block="document-list"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="bg-portal-bg border border-white/10">
					<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-end">
						<div className="space-y-1">
							<p className="text-portal-accent font-mono text-xs tabular-nums">
								{block.eyebrow} · {block.documents.length} Berkas
							</p>
							<h2 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em] sm:text-2xl">
								{block.title}
							</h2>
						</div>
						<p className="text-portal-muted text-xs sm:text-sm">{block.subtitle}</p>
					</div>

					<ul className="divide-y divide-white/10">
						{block.documents.map((doc) => {
							const isExpanded = expandedId === doc.id;
							const isDownloaded = downloadedId === doc.id;
							return (
								<li
									key={doc.id}
									className="hover:bg-portal-surface-hover px-6 py-5 transition-colors"
								>
									<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
										<div className="flex min-w-0 items-start gap-4">
											<div className="bg-portal-surface text-portal-accent flex h-11 w-11 shrink-0 flex-col items-center justify-center border border-white/15 font-mono text-[10px] font-semibold">
												<RiFileTextLine
													className="text-portal-muted mb-0.5 h-3.5 w-3.5"
													aria-hidden="true"
												/>
												<span>{doc.format}</span>
											</div>

											<div className="min-w-0 space-y-1">
												<p className="text-portal-muted font-mono text-[11px] tabular-nums">
													<span className="text-portal-fg-secondary">{doc.code}</span> ·{' '}
													{doc.format} · {doc.sizeLabel} · {doc.updatedAt}
												</p>
												<h3 className="font-display text-portal-fg text-base font-bold">
													{doc.title}
												</h3>
												<p className="text-portal-muted text-xs">{doc.unit}</p>
											</div>
										</div>

										<div className="flex shrink-0 flex-wrap items-center gap-2">
											<button
												type="button"
												aria-expanded={isExpanded}
												onClick={() => setExpandedId(isExpanded ? null : doc.id)}
												className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
											>
												<span>Ringkasan</span>
												{isExpanded ? (
													<RiArrowUpSLine className="h-3.5 w-3.5" aria-hidden="true" />
												) : (
													<RiArrowDownSLine className="h-3.5 w-3.5" aria-hidden="true" />
												)}
											</button>

											<button
												type="button"
												onClick={() => handleDownload(doc)}
												aria-label={`Unduh dokumen ${doc.title}`}
												className={`inline-flex h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
													isDownloaded
														? 'bg-portal-accent text-portal-bg'
														: 'bg-portal-fg text-portal-bg hover:bg-portal-accent'
												}`}
											>
												{isDownloaded ? (
													<>
														<RiCheckLine className="h-3.5 w-3.5" aria-hidden="true" />
														<span>Terunduh</span>
													</>
												) : (
													<>
														<RiDownloadLine className="h-3.5 w-3.5" aria-hidden="true" />
														<span>Unduh</span>
													</>
												)}
											</button>
										</div>
									</div>

									{isExpanded && (
										<div className="text-portal-fg-secondary mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed">
											<p>{doc.summary}</p>
											<p className="text-portal-muted mt-1.5 font-mono text-[11px]">
												Berkas: {doc.filename}
											</p>
										</div>
									)}
								</li>
							);
						})}
					</ul>
				</div>
			</div>
		</section>
	);
}

export function CtaBannerBlockView({
	block,
	onNavigateRoute
}: {
	block: CtaBannerBlock;
	onNavigateRoute: (route: PortalRoute) => void;
}) {
	return (
		<section
			id={block.id}
			data-page-block="cta-banner"
			className="bg-portal-surface-hover border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
					<div className="space-y-4 lg:col-span-8">
						<p className="text-portal-accent font-mono text-xs">{block.eyebrow}</p>
						<h2 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance]">
							<span className="text-portal-subtle">{block.mutedHeadline} </span>
							<span className="text-portal-fg">{block.primaryHeadline}</span>
						</h2>
						<p className="text-portal-fg-secondary max-w-2xl text-sm leading-relaxed">
							{block.description}
						</p>
						<p className="text-portal-muted font-mono text-xs tabular-nums">{block.serviceMeta}</p>
					</div>

					<div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
						<button
							type="button"
							onClick={() => onNavigateRoute(block.primaryAction.targetRoute)}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 px-5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>{block.primaryAction.label}</span>
							<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
						</button>

						{block.secondaryAction && (
							<button
								type="button"
								onClick={() => onNavigateRoute(block.secondaryAction!.targetRoute)}
								className="bg-portal-bg text-portal-fg inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 border border-white/15 px-5 text-xs font-semibold whitespace-nowrap transition-colors hover:border-white/40"
							>
								<span>{block.secondaryAction.label}</span>
								<RiArrowRightUpLine className="text-portal-muted h-4 w-4" aria-hidden="true" />
							</button>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
