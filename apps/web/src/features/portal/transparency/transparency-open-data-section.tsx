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
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-xl space-y-2">
						<p className="font-mono text-xs text-[#8E8E95]">
							06. Satu Data Provinsi · Format Terbuka Siap Olah (CSV)
						</p>
						<h2
							id="satudata-heading"
							className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
						>
							Dataset kinerja layanan, pangan, dan realisasi APBD.
						</h2>
					</div>
					<p className="font-mono text-xs text-[#8E8E95]">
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
										<p className="font-mono text-xs text-[#8E8E95]">
											<span className="text-[#FF4D24]">{dataset.code}</span> · {dataset.domain} ·{' '}
											{dataset.format} · {dataset.rowCount} · Diperbarui {dataset.updatedAt}
										</p>
										<h3 className="font-display text-lg font-bold text-[#F4F4F0]">
											{dataset.title}
										</h3>
										<p className="max-w-2xl text-xs leading-relaxed text-[#8E8E95]">
											{dataset.summary} ({dataset.agency})
										</p>
									</div>

									<div className="flex shrink-0 flex-wrap items-center gap-2.5">
										<button
											type="button"
											aria-expanded={isExpanded}
											onClick={() => setExpandedDatasetId(isExpanded ? null : dataset.id)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
										>
											{isExpanded ? 'Sembunyikan Tabel' : 'Lihat Tabel HTML'}
										</button>

										<button
											type="button"
											onClick={() => handleDownloadCsv(dataset)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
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
									<div className="mt-5 overflow-x-auto border border-white/10 bg-[#111114]">
										<table className="w-full min-w-[560px] text-left text-xs">
											<thead>
												<tr className="border-b border-white/10 font-mono text-[11px] text-[#8E8E95]">
													{dataset.headers.map((header) => (
														<th key={header} className="px-4 py-3 font-medium">
															{header.replace(/_/g, ' ')}
														</th>
													))}
												</tr>
											</thead>
											<tbody className="divide-y divide-white/10">
												{dataset.rows.map((row, rowIdx) => (
													<tr key={rowIdx} className="hover:bg-[#16161A]">
														{row.map((cell, cellIdx) => (
															<td
																key={cellIdx}
																className={`px-4 py-3 ${
																	cellIdx === 0
																		? 'font-medium text-[#F4F4F0]'
																		: 'font-mono text-[#D4D4D8] tabular-nums'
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
