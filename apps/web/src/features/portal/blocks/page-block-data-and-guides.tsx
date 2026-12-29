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
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-2 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-baseline lg:px-10">
					<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
					<h2 className="font-display text-base font-bold text-[#F4F4F0] sm:text-lg">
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
							<p className="font-mono text-[11px] text-[#71717A] tabular-nums">0{idx + 1}</p>
							<dd className="font-display text-[clamp(2rem,3vw,2.75rem)] leading-none font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
								{metric.value}
							</dd>
							<div className="space-y-1 pt-1">
								<dt className="text-sm font-semibold text-[#F4F4F0]">{metric.label}</dt>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{metric.detail}</p>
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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-10 lg:flex-row lg:items-end lg:px-10">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display max-w-2xl text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="max-w-md text-sm leading-relaxed text-[#8E8E95]">{block.subtitle}</p>
				</div>

				<div
					className={`grid grid-cols-1 divide-y divide-white/10 ${gridCols} lg:divide-x lg:divide-y-0`}
				>
					{block.cards.map((card) => (
						<article
							key={card.index}
							className="flex flex-col justify-between gap-6 bg-[#0B0B0C] p-6 transition-colors hover:bg-[#111114] lg:p-8"
						>
							<div className="space-y-4">
								<p className="font-mono text-xs text-[#FF4D24] tabular-nums">{card.index}.</p>
								<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
									{card.title}
								</h3>
								<p className="text-sm leading-relaxed text-[#D4D4D8]">{card.body}</p>
							</div>
							<p className="border-t border-white/10 pt-4 font-mono text-xs text-[#8E8E95]">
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
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display max-w-2xl text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
							{block.title}
						</h2>
					</div>
					<p className="max-w-md text-sm leading-relaxed text-[#8E8E95]">{block.subtitle}</p>
				</div>

				<ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
					{block.steps.map((step) => (
						<li
							key={step.number}
							className="flex flex-col justify-between gap-5 border border-white/10 bg-[#0B0B0C] p-6"
						>
							<div className="space-y-4">
								<div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3">
									<span className="font-display text-2xl font-bold text-[#FF4D24] tabular-nums">
										{step.number}
									</span>
									<span className="font-mono text-[11px] text-[#8E8E95]">{step.duration}</span>
								</div>
								<h3 className="font-display text-base font-bold text-[#F4F4F0] sm:text-lg">
									{step.title}
								</h3>
								<p className="text-sm leading-relaxed text-[#D4D4D8]">{step.description}</p>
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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="border border-white/10 bg-[#0E0E11]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-end">
						<div className="space-y-1.5">
							<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
							<h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
								{block.title}
							</h2>
							<p className="text-xs text-[#8E8E95] sm:text-sm">{block.subtitle}</p>
						</div>

						<button
							type="button"
							onClick={handleExportCsv}
							className="inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-2 border border-white/15 bg-[#0B0B0C] px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{downloaded ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>CSV Diunduh</span>
								</>
							) : (
								<>
									<RiFileExcel2Line className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>Unduh CSV</span>
								</>
							)}
						</button>
					</div>

					<div className="w-full overflow-x-auto">
						<table className="w-full min-w-[600px] border-collapse text-left text-sm">
							<thead>
								<tr className="border-b border-white/10 bg-[#131316]">
									{block.columns.map((col) => (
										<th
											key={col.key}
											scope="col"
											className={`px-6 py-3.5 font-mono text-xs font-semibold text-[#A1A1AA] ${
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
							<tbody className="divide-y divide-white/10 bg-[#0B0B0C]">
								{block.rows.map((row, rIdx) => (
									<tr key={rIdx} className="transition-colors hover:bg-[#111114]">
										{block.columns.map((col, cIdx) => (
											<td
												key={col.key}
												className={`px-6 py-4 ${
													cIdx === 0 ? 'font-medium text-[#F4F4F0]' : 'text-[#D4D4D8]'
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
									<tr className="border-t border-white/15 bg-[#131316] font-semibold text-[#F4F4F0]">
										{block.columns.map((col) => (
											<td
												key={col.key}
												className={`px-6 py-4 ${
													col.numeric ? 'font-mono text-[#FF4D24] tabular-nums' : ''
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

					<div className="border-t border-white/10 px-6 py-3.5 font-mono text-xs text-[#8E8E95]">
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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-10 lg:col-span-4 lg:border-r lg:border-b-0 lg:px-10 lg:py-14">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
							<h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0] sm:text-3xl">
								{block.title}
							</h2>
							<p className="text-sm leading-relaxed text-[#8E8E95]">{block.summary}</p>
						</div>

						<div className="space-y-4 border-t border-white/10 pt-5">
							<p className="text-xs leading-relaxed text-[#A1A1AA]">{block.contactNote}</p>
							<button
								type="button"
								onClick={() => setOpenIds(allOpen ? [] : block.items.map((item) => item.id))}
								className="inline-flex h-9 cursor-pointer items-center border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
							>
								{allOpen ? 'Tutup Semua Jawaban' : 'Buka Semua Jawaban'}
							</button>
						</div>
					</div>

					<div className="divide-y divide-white/10 lg:col-span-8">
						{block.items.map((item, idx) => {
							const isOpen = openIds.includes(item.id);
							return (
								<div key={item.id} className="bg-[#0B0B0C]">
									<button
										type="button"
										aria-expanded={isOpen}
										onClick={() => toggleItem(item.id)}
										className="flex w-full cursor-pointer items-start justify-between gap-4 px-6 py-6 text-left transition-colors hover:bg-[#111114] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF4D24] lg:px-10"
									>
										<div className="flex items-baseline gap-4">
											<span className="shrink-0 font-mono text-xs text-[#FF4D24] tabular-nums">
												0{idx + 1}.
											</span>
											<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] sm:text-lg">
												{item.question}
											</span>
										</div>
										{isOpen ? (
											<RiArrowUpSLine
												className="mt-1 h-4 w-4 shrink-0 text-[#FF4D24]"
												aria-hidden="true"
											/>
										) : (
											<RiArrowDownSLine
												className="mt-1 h-4 w-4 shrink-0 text-[#8E8E95]"
												aria-hidden="true"
											/>
										)}
									</button>

									{isOpen && (
										<div className="border-t border-white/5 bg-[#0E0E11] px-6 py-5 pl-14 text-sm leading-relaxed text-[#D4D4D8] lg:px-10 lg:pl-[4.75rem]">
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
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="border border-white/10 bg-[#0B0B0C]">
					<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-end">
						<div className="space-y-1">
							<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
								{block.eyebrow} · {block.documents.length} Berkas
							</p>
							<h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
								{block.title}
							</h2>
						</div>
						<p className="text-xs text-[#8E8E95] sm:text-sm">{block.subtitle}</p>
					</div>

					<ul className="divide-y divide-white/10">
						{block.documents.map((doc) => {
							const isExpanded = expandedId === doc.id;
							const isDownloaded = downloadedId === doc.id;
							return (
								<li key={doc.id} className="px-6 py-5 transition-colors hover:bg-[#111114]">
									<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
										<div className="flex min-w-0 items-start gap-4">
											<div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center border border-white/15 bg-[#0E0E11] font-mono text-[10px] font-semibold text-[#FF4D24]">
												<RiFileTextLine
													className="mb-0.5 h-3.5 w-3.5 text-[#8E8E95]"
													aria-hidden="true"
												/>
												<span>{doc.format}</span>
											</div>

											<div className="min-w-0 space-y-1">
												<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
													<span className="text-[#D4D4D8]">{doc.code}</span> · {doc.format} ·{' '}
													{doc.sizeLabel} · {doc.updatedAt}
												</p>
												<h3 className="font-display text-base font-bold text-[#F4F4F0]">
													{doc.title}
												</h3>
												<p className="text-xs text-[#8E8E95]">{doc.unit}</p>
											</div>
										</div>

										<div className="flex shrink-0 flex-wrap items-center gap-2">
											<button
												type="button"
												aria-expanded={isExpanded}
												onClick={() => setExpandedId(isExpanded ? null : doc.id)}
												className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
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
														? 'bg-[#FF4D24] text-[#0B0B0C]'
														: 'bg-[#F4F4F0] text-[#0B0B0C] hover:bg-[#FF4D24]'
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
										<div className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-[#D4D4D8]">
											<p>{doc.summary}</p>
											<p className="mt-1.5 font-mono text-[11px] text-[#8E8E95]">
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
			className="border-b border-white/10 bg-[#111114]"
		>
			<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
				<div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
					<div className="space-y-4 lg:col-span-8">
						<p className="font-mono text-xs text-[#FF4D24]">{block.eyebrow}</p>
						<h2 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance]">
							<span className="text-[#71717A]">{block.mutedHeadline} </span>
							<span className="text-[#F4F4F0]">{block.primaryHeadline}</span>
						</h2>
						<p className="max-w-2xl text-sm leading-relaxed text-[#D4D4D8]">{block.description}</p>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums">{block.serviceMeta}</p>
					</div>

					<div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
						<button
							type="button"
							onClick={() => onNavigateRoute(block.primaryAction.targetRoute)}
							className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<span>{block.primaryAction.label}</span>
							<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
						</button>

						{block.secondaryAction && (
							<button
								type="button"
								onClick={() => onNavigateRoute(block.secondaryAction!.targetRoute)}
								className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 border border-white/15 bg-[#0B0B0C] px-5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
							>
								<span>{block.secondaryAction.label}</span>
								<RiArrowRightUpLine className="h-4 w-4 text-[#8E8E95]" aria-hidden="true" />
							</button>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
