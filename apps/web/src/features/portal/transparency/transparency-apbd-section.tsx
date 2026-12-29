import { RiFileTextLine } from '@remixicon/react';
import { useState } from 'react';
import { computeBudgetUtilization, formatBillionRupiah } from '../model';
import { APBD_SECTORS } from '../model.data';
import type { ApbdSector } from '../model.types';

interface TransparencyApbdSectionProps {
	onOpenSectorDoc: (sector: ApbdSector) => void;
}

export function TransparencyApbdSection({ onOpenSectorDoc }: TransparencyApbdSectionProps) {
	const [activeSectorIndex, setActiveSectorIndex] = useState(0);

	const activeSector = APBD_SECTORS[activeSectorIndex] ?? APBD_SECTORS[0]!;
	const utilizationPercent = computeBudgetUtilization(
		activeSector.realizedBillion,
		activeSector.allocatedBillion
	);

	return (
		<section
			id="transparansi"
			aria-labelledby="transparansi-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-10 border-b border-white/10 px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-20">
						<div className="space-y-4">
							<p className="font-mono text-xs text-[#8E8E95]">
								01. Transparansi Anggaran · APBD 2026
							</p>
							<h2
								id="transparansi-heading"
								className="font-display text-[clamp(2rem,3.5vw,3.1rem)] leading-[1.04] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Setiap rupiah belanja daerah terbuka untuk diawasi warga.
							</h2>
							<p className="max-w-md text-[15px] leading-relaxed text-[#8E8E95]">
								Pilih sektor belanja prioritas untuk meninjau pagu anggaran, realisasi hingga
								Triwulan III 2026, serta dokumen pelaksanaan anggaran (DPA) resmi.
							</p>
						</div>

						<div
							role="tablist"
							aria-label="Sektor belanja APBD 2026"
							className="flex flex-col divide-y divide-white/10 border-y border-white/10"
						>
							{APBD_SECTORS.map((sector, idx) => {
								const isSelected = idx === activeSectorIndex;
								return (
									<button
										key={sector.id}
										type="button"
										role="tab"
										aria-selected={isSelected}
										aria-controls="apbd-sector-panel"
										id={`apbd-tab-${idx}`}
										onClick={() => setActiveSectorIndex(idx)}
										className={`flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
											isSelected ? 'text-[#F4F4F0]' : 'text-[#71717A] hover:text-[#D4D4D8]'
										}`}
									>
										<span className="flex items-baseline gap-4">
											<span
												className={`font-mono text-xs tabular-nums ${
													isSelected ? 'text-[#FF4D24]' : 'text-[#52525B]'
												}`}
											>
												{sector.code}
											</span>
											<span className="font-display text-base font-semibold tracking-[-0.015em]">
												{sector.title}
											</span>
										</span>
										<span className="font-mono text-xs" aria-hidden="true">
											{isSelected ? '—' : '+'}
										</span>
									</button>
								);
							})}
						</div>
					</div>

					<div
						id="apbd-sector-panel"
						role="tabpanel"
						aria-labelledby={`apbd-tab-${activeSectorIndex}`}
						className="flex flex-col justify-between gap-10 bg-[#111114] px-6 py-14 lg:col-span-7 lg:px-14 lg:py-20"
					>
						<div className="space-y-6">
							<div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-xs">
								<span className="text-[#FF4D24] tabular-nums">{activeSector.code}</span>
								<span className="text-[#8E8E95]">{activeSector.documentRef}</span>
							</div>

							<h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#F4F4F0]">
								{activeSector.title}
							</h3>

							<p className="max-w-xl text-base leading-relaxed text-[#D4D4D8]">
								{activeSector.summary}
							</p>

							<dl className="grid grid-cols-1 gap-6 border-y border-white/10 py-6 sm:grid-cols-3">
								<div className="space-y-1">
									<dt className="text-xs text-[#8E8E95]">Pagu Anggaran 2026</dt>
									<dd className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
										{formatBillionRupiah(activeSector.allocatedBillion)}
									</dd>
								</div>
								<div className="space-y-1">
									<dt className="text-xs text-[#8E8E95]">Realisasi s.d. TW III</dt>
									<dd className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
										{formatBillionRupiah(activeSector.realizedBillion)}
									</dd>
								</div>
								<div className="space-y-1">
									<dt className="text-xs text-[#8E8E95]">Persentase Serapan</dt>
									<dd
										data-testid="apbd-utilization"
										className="font-display text-2xl font-bold tracking-[-0.03em] text-[#FF4D24] tabular-nums"
									>
										{utilizationPercent.toFixed(1).replace('.', ',')}%
									</dd>
								</div>
							</dl>

							<div className="space-y-2">
								<div className="h-1.5 w-full bg-white/10">
									<div
										aria-hidden="true"
										className="h-full origin-left bg-[#FF4D24] transition-transform duration-300"
										style={{ transform: `scaleX(${utilizationPercent / 100})` }}
									/>
								</div>
							</div>
						</div>

						<div className="space-y-6">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#8E8E95]">Rincian program prioritas sektor</p>
								<div className="divide-y divide-white/10 border-y border-white/10">
									{activeSector.subPrograms.map((sub) => (
										<div
											key={sub.name}
											className="grid grid-cols-1 gap-2 py-3 text-sm sm:grid-cols-12 sm:items-center"
										>
											<span className="text-[#F4F4F0] sm:col-span-6">{sub.name}</span>
											<span className="font-mono text-xs text-[#8E8E95] tabular-nums sm:col-span-3 sm:text-right">
												{sub.realizedT} / {sub.allocatedT}
											</span>
											<span className="font-mono text-xs font-medium text-[#F4F4F0] tabular-nums sm:col-span-3 sm:text-right">
												{sub.percent.toFixed(1).replace('.', ',')}% terserap
											</span>
										</div>
									))}
								</div>
							</div>

							<div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-[#0B0B0C] px-5 py-4">
								<div className="space-y-0.5">
									<p className="text-xs font-medium text-[#8E8E95]">Catatan akuntabilitas</p>
									<p className="text-sm font-medium text-[#F4F4F0]">{activeSector.auditNote}</p>
								</div>
								<button
									type="button"
									onClick={() => onOpenSectorDoc(activeSector)}
									className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<RiFileTextLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Ringkasan DPA</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
