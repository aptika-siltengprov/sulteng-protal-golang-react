import {
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiCheckLine,
	RiDownloadLine,
	RiFileExcel2Line,
	RiFileTextLine
} from '@remixicon/react';
import { useState } from 'react';
import {
	buildTableCsv,
	type ArticleAttachmentFile,
	type ArticleFileBlock,
	type ArticleTableBlock
} from '../model.article-blocks';

function triggerClientDownload(filename: string, content: string, mimeType: string) {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function FileBlockView({ block }: { block: ArticleFileBlock }) {
	const [expandedFileId, setExpandedFileId] = useState<string | null>(null);
	const [downloadedId, setDownloadedId] = useState<string | null>(null);

	const handleDownload = (file: ArticleAttachmentFile) => {
		const mime = file.format === 'CSV' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8';
		triggerClientDownload(file.downloadFilename, file.downloadContent, mime);
		setDownloadedId(file.id);
		window.setTimeout(() => {
			setDownloadedId((curr) => (curr === file.id ? null : curr));
		}, 2400);
	};

	return (
		<section
			id={block.id}
			data-block-type="file"
			aria-label={block.title ?? 'Lampiran berkas resmi'}
			className="scroll-mt-24 border border-white/10 bg-[#0E0E11]"
		>
			<div className="flex flex-col justify-between gap-1.5 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-baseline sm:px-6">
				<div className="space-y-1">
					<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
						Lampiran Berkas · {block.files.length} Dokumen
					</p>
					{block.title && (
						<h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[#F4F4F0]">
							{block.title}
						</h3>
					)}
				</div>
				{block.subtitle && <p className="text-xs text-[#8E8E95]">{block.subtitle}</p>}
			</div>

			<ul className="divide-y divide-white/10">
				{block.files.map((file) => {
					const isExpanded = expandedFileId === file.id;
					const isDownloaded = downloadedId === file.id;

					return (
						<li key={file.id} className="px-5 py-5 transition-colors hover:bg-[#121216] sm:px-6">
							<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
								<div className="flex min-w-0 items-start gap-3.5">
									<div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center border border-white/15 bg-[#0B0B0C] font-mono text-[10px] font-semibold text-[#FF4D24]">
										<RiFileTextLine
											className="mb-0.5 h-3.5 w-3.5 text-[#8E8E95]"
											aria-hidden="true"
										/>
										<span>{file.format}</span>
									</div>

									<div className="min-w-0 space-y-1">
										<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
											<span className="text-[#D4D4D8]">{file.code}</span> · {file.format} ·{' '}
											{file.sizeLabel} · {file.updatedAt}
										</p>
										<h4 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
											{file.title}
										</h4>
										<p className="text-xs text-[#8E8E95]">{file.unit}</p>
									</div>
								</div>

								<div className="flex shrink-0 flex-wrap items-center gap-2">
									<button
										type="button"
										aria-expanded={isExpanded}
										onClick={() => setExpandedFileId(isExpanded ? null : file.id)}
										className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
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
										onClick={() => handleDownload(file)}
										aria-label={`Unduh berkas ${file.title}`}
										className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
									<p>{file.summary}</p>
									<p className="mt-2 font-mono text-[11px] text-[#8E8E95]">
										Nama berkas: {file.downloadFilename}
									</p>
								</div>
							)}
						</li>
					);
				})}
			</ul>
		</section>
	);
}

export function TableBlockView({ block }: { block: ArticleTableBlock }) {
	const [csvDownloaded, setCsvDownloaded] = useState(false);

	const handleDownloadCsv = () => {
		const csv = buildTableCsv(block);
		const filename = block.downloadableCsvName ?? `${block.id}.csv`;
		triggerClientDownload(filename, csv, 'text/csv;charset=utf-8');
		setCsvDownloaded(true);
		window.setTimeout(() => setCsvDownloaded(false), 2400);
	};

	return (
		<section
			id={block.id}
			data-block-type="table"
			aria-label={block.title}
			className="scroll-mt-24 border border-white/10 bg-[#0E0E11]"
		>
			<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-end sm:px-6">
				<div className="space-y-1">
					<p className="font-mono text-xs text-[#FF4D24] tabular-nums">
						Tabel Data · {block.rows.length} Baris
					</p>
					<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
						{block.title}
					</h3>
					{block.subtitle && <p className="text-xs text-[#8E8E95]">{block.subtitle}</p>}
				</div>

				{block.downloadableCsvName && (
					<button
						type="button"
						onClick={handleDownloadCsv}
						className="inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3.5 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						{csvDownloaded ? (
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
				)}
			</div>

			<div className="w-full overflow-x-auto">
				<table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
					<thead>
						<tr className="border-b border-white/10 bg-[#131316]">
							{block.columns.map((col) => (
								<th
									key={col.key}
									scope="col"
									className={`px-5 py-3.5 font-mono text-[11px] font-semibold text-[#A1A1AA] ${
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
						{block.rows.map((row, rowIdx) => (
							<tr key={rowIdx} className="transition-colors hover:bg-[#111114]">
								{block.columns.map((col, colIdx) => (
									<td
										key={col.key}
										className={`px-5 py-3.5 ${
											colIdx === 0 ? 'font-medium text-[#F4F4F0]' : 'text-[#D4D4D8]'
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
										className={`px-5 py-3.5 ${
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

			{block.sourceNote && (
				<div className="border-t border-white/10 px-5 py-3 font-mono text-[11px] text-[#8E8E95] sm:px-6">
					{block.sourceNote}
				</div>
			)}
		</section>
	);
}
