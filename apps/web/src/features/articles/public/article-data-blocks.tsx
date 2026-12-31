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
} from '../model.blocks';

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
		if (!file.downloadUrl) {
			const mime = file.format === 'CSV' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8';
			triggerClientDownload(file.downloadFilename, file.downloadContent ?? '', mime);
		}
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
			className="bg-portal-surface scroll-mt-24 border border-white/10"
		>
			<div className="flex flex-col justify-between gap-1.5 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-baseline sm:px-6">
				<div className="space-y-1">
					<p className="text-portal-accent font-mono text-xs tabular-nums">
						Lampiran Berkas · {block.files.length} Dokumen
					</p>
					{block.title && (
						<h3 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							{block.title}
						</h3>
					)}
				</div>
				{block.subtitle && <p className="text-portal-muted text-xs">{block.subtitle}</p>}
			</div>

			<ul className="divide-y divide-white/10">
				{block.files.map((file) => {
					const isExpanded = expandedFileId === file.id;
					const isDownloaded = downloadedId === file.id;

					return (
						<li
							key={file.id}
							className="hover:bg-portal-surface-hover px-5 py-5 transition-colors sm:px-6"
						>
							<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
								<div className="flex min-w-0 items-start gap-3.5">
									<div className="bg-portal-bg text-portal-accent flex h-11 w-11 shrink-0 flex-col items-center justify-center border border-white/15 font-mono text-[10px] font-semibold">
										<RiFileTextLine
											className="text-portal-muted mb-0.5 h-3.5 w-3.5"
											aria-hidden="true"
										/>
										<span>{file.format}</span>
									</div>

									<div className="min-w-0 space-y-1">
										<p className="text-portal-muted font-mono text-[11px] tabular-nums">
											<span className="text-portal-fg-secondary">{file.code}</span> · {file.format}{' '}
											· {file.sizeLabel} · {file.updatedAt}
										</p>
										<h4 className="font-display text-portal-fg text-base leading-snug font-bold">
											{file.title}
										</h4>
										<p className="text-portal-muted text-xs">{file.unit}</p>
									</div>
								</div>

								<div className="flex shrink-0 flex-wrap items-center gap-2">
									<button
										type="button"
										aria-expanded={isExpanded}
										onClick={() => setExpandedFileId(isExpanded ? null : file.id)}
										className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
									>
										<span>Ringkasan</span>
										{isExpanded ? (
											<RiArrowUpSLine className="h-3.5 w-3.5" aria-hidden="true" />
										) : (
											<RiArrowDownSLine className="h-3.5 w-3.5" aria-hidden="true" />
										)}
									</button>

									{file.downloadUrl ? (
										<a
											href={file.downloadUrl}
											target="_blank"
											rel="noopener noreferrer"
											download={file.downloadFilename || undefined}
											onClick={() => handleDownload(file)}
											aria-label={`Unduh berkas ${file.title}`}
											className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
										</a>
									) : (
										<button
											type="button"
											onClick={() => handleDownload(file)}
											aria-label={`Unduh berkas ${file.title}`}
											className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
									)}
								</div>
							</div>

							{isExpanded && (
								<div className="text-portal-fg-secondary mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed">
									<p>{file.summary}</p>
									<p className="text-portal-muted mt-2 font-mono text-[11px]">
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
			className="bg-portal-surface scroll-mt-24 border border-white/10"
		>
			<div className="flex flex-col justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-end sm:px-6">
				<div className="space-y-1">
					<p className="text-portal-accent font-mono text-xs tabular-nums">
						Tabel Data · {block.rows.length} Baris
					</p>
					<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
						{block.title}
					</h3>
					{block.subtitle && <p className="text-portal-muted text-xs">{block.subtitle}</p>}
				</div>

				{block.downloadableCsvName && (
					<button
						type="button"
						onClick={handleDownloadCsv}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
					>
						{csvDownloaded ? (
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
				)}
			</div>

			<div className="w-full overflow-x-auto">
				<table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
					<thead>
						<tr className="bg-portal-elevated border-b border-white/10">
							{block.columns.map((col) => (
								<th
									key={col.key}
									scope="col"
									className={`text-portal-fg-muted px-5 py-3.5 font-mono text-[11px] font-semibold ${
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
						{block.rows.map((row, rowIdx) => (
							<tr key={rowIdx} className="hover:bg-portal-surface-hover transition-colors">
								{block.columns.map((col, colIdx) => (
									<td
										key={col.key}
										className={`px-5 py-3.5 ${
											colIdx === 0 ? 'text-portal-fg font-medium' : 'text-portal-fg-secondary'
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
										className={`px-5 py-3.5 ${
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

			{block.sourceNote && (
				<div className="text-portal-muted border-t border-white/10 px-5 py-3 font-mono text-[11px] sm:px-6">
					{block.sourceNote}
				</div>
			)}
		</section>
	);
}
