import { RiCheckLine, RiDownloadLine } from '@remixicon/react';
import { useState } from 'react';
import { generateCsvContent } from '../model';
import { OPEN_DATASETS } from '../model.civic-data';
import type { OpenDataset } from '../model.types';

export function TransparencyOpenDataSection() {
	const [expandedDatasetId, setExpandedDatasetId] = useState<string | null>(
		OPEN_DATASETS[0]?.id ?? null
	);
	const [downloadedId, setDownloadedId] = useState<string | null>(null);

	const handleDownloadCsv = (dataset: OpenDataset) => {
		const csv = generateCsvContent(dataset.headers, dataset.rows);
		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `${dataset.id}.csv`;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		setDownloadedId(dataset.id);
		window.setTimeout(() => {
			setDownloadedId((prev) => (prev === dataset.id ? null : prev));
		}, 2200);
	};

	return (
		<section
			id="satu-data"
			aria-labelledby="satudata-heading"
			className="bg-portal-bg scroll-mt-16 border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-xl space-y-2">
						<p className="text-portal-muted font-mono text-xs">
							06. Satu Data Provinsi · Format Terbuka Siap Olah (CSV)
						</p>
						<h2
							id="satudata-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
						>
							Dataset kinerja layanan, pangan, dan realisasi APBD.
						</h2>
					</div>
					<p className="text-portal-muted font-mono text-xs">
						Bukan tangkapan layar · Dapat dibaca langsung di web &amp; diunduh CSV
					</p>
				</div>

				<div className="divide-y divide-white/10">
					{OPEN_DATASETS.map((dataset) => {
						const isExpanded = expandedDatasetId === dataset.id;
						const isDownloaded = downloadedId === dataset.id;
						return (
							<div key={dataset.id} className="px-6 py-6 lg:px-10">
								<div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
									<div className="space-y-1.5">
										<p className="text-portal-muted font-mono text-xs">
											<span className="text-portal-accent">{dataset.code}</span> · {dataset.domain}{' '}
											· {dataset.format} · {dataset.rowCount} · Diperbarui {dataset.updatedAt}
										</p>
										<h3 className="font-display text-portal-fg text-lg font-bold">
											{dataset.title}
										</h3>
										<p className="text-portal-muted max-w-2xl text-xs leading-relaxed">
											{dataset.summary} ({dataset.agency})
										</p>
									</div>

									<div className="flex shrink-0 flex-wrap items-center gap-2.5">
										<button
											type="button"
											aria-expanded={isExpanded}
											onClick={() => setExpandedDatasetId(isExpanded ? null : dataset.id)}
											className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
										>
											{isExpanded ? 'Sembunyikan Tabel' : 'Lihat Tabel HTML'}
										</button>

										<button
											type="button"
											onClick={() => handleDownloadCsv(dataset)}
											className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
										>
											{isDownloaded ? (
												<>
													<RiCheckLine className="h-3.5 w-3.5" aria-hidden="true" />
													<span>CSV Diunduh</span>
												</>
											) : (
												<>
													<RiDownloadLine className="h-3.5 w-3.5" aria-hidden="true" />
													<span>Unduh CSV</span>
												</>
											)}
										</button>
									</div>
								</div>

								{isExpanded && (
									<div className="bg-portal-surface-hover mt-5 overflow-x-auto border border-white/10">
										<table className="w-full min-w-[560px] text-left text-xs">
											<thead>
												<tr className="text-portal-muted border-b border-white/10 font-mono text-[11px]">
													{dataset.headers.map((header) => (
														<th key={header} className="px-4 py-3 font-medium">
															{header.replace(/_/g, ' ')}
														</th>
													))}
												</tr>
											</thead>
											<tbody className="divide-y divide-white/10">
												{dataset.rows.map((row, rowIdx) => (
													<tr key={rowIdx} className="hover:bg-portal-elevated">
														{row.map((cell, cellIdx) => (
															<td
																key={cellIdx}
																className={`px-4 py-3 ${
																	cellIdx === 0
																		? 'text-portal-fg font-medium'
																		: 'text-portal-fg-secondary font-mono tabular-nums'
																}`}
															>
																{cell}
															</td>
														))}
													</tr>
												))}
											</tbody>
										</table>
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
