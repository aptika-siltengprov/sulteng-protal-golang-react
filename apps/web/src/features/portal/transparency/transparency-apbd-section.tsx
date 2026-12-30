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
			className="bg-portal-bg scroll-mt-16 border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-10 border-b border-white/10 px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-20">
						<div className="space-y-4">
							<p className="text-portal-muted font-mono text-xs">
								01. Transparansi Anggaran · APBD 2026
							</p>
							<h2
								id="transparansi-heading"
								className="font-display text-portal-fg text-[clamp(2rem,3.5vw,3.1rem)] leading-[1.04] font-bold tracking-[-0.03em] [text-wrap:balance]"
							>
								Setiap rupiah belanja daerah terbuka untuk diawasi warga.
							</h2>
							<p className="text-portal-muted max-w-md text-[15px] leading-relaxed">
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
										className={`focus-visible:outline-portal-accent flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
											isSelected
												? 'text-portal-fg'
												: 'text-portal-subtle hover:text-portal-fg-secondary'
										}`}
									>
										<span className="flex items-baseline gap-4">
											<span
												className={`font-mono text-xs tabular-nums ${
													isSelected ? 'text-portal-accent' : 'text-portal-dim'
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
						className="bg-portal-surface-hover flex flex-col justify-between gap-10 px-6 py-14 lg:col-span-7 lg:px-14 lg:py-20"
					>
						<div className="space-y-6">
							<div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-xs">
								<span className="text-portal-accent tabular-nums">{activeSector.code}</span>
								<span className="text-portal-muted">{activeSector.documentRef}</span>
							</div>

							<h3 className="font-display text-portal-fg text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.03em]">
								{activeSector.title}
							</h3>

							<p className="text-portal-fg-secondary max-w-xl text-base leading-relaxed">
								{activeSector.summary}
							</p>

							<dl className="grid grid-cols-1 gap-6 border-y border-white/10 py-6 sm:grid-cols-3">
								<div className="space-y-1">
									<dt className="text-portal-muted text-xs">Pagu Anggaran 2026</dt>
									<dd className="font-display text-portal-fg text-2xl font-bold tracking-[-0.03em] tabular-nums">
										{formatBillionRupiah(activeSector.allocatedBillion)}
									</dd>
								</div>
								<div className="space-y-1">
									<dt className="text-portal-muted text-xs">Realisasi s.d. TW III</dt>
									<dd className="font-display text-portal-fg text-2xl font-bold tracking-[-0.03em] tabular-nums">
										{formatBillionRupiah(activeSector.realizedBillion)}
									</dd>
								</div>
								<div className="space-y-1">
									<dt className="text-portal-muted text-xs">Persentase Serapan</dt>
									<dd
										data-testid="apbd-utilization"
										className="font-display text-portal-accent text-2xl font-bold tracking-[-0.03em] tabular-nums"
									>
										{utilizationPercent.toFixed(1).replace('.', ',')}%
									</dd>
								</div>
							</dl>

							<div className="space-y-2">
								<div className="h-1.5 w-full bg-white/10">
									<div
										aria-hidden="true"
										className="bg-portal-accent h-full origin-left transition-transform duration-300"
										style={{ transform: `scaleX(${utilizationPercent / 100})` }}
									/>
								</div>
							</div>
						</div>

						<div className="space-y-6">
							<div className="space-y-3">
								<p className="text-portal-muted font-mono text-xs">
									Rincian program prioritas sektor
								</p>
								<div className="divide-y divide-white/10 border-y border-white/10">
									{activeSector.subPrograms.map((sub) => (
										<div
											key={sub.name}
											className="grid grid-cols-1 gap-2 py-3 text-sm sm:grid-cols-12 sm:items-center"
										>
											<span className="text-portal-fg sm:col-span-6">{sub.name}</span>
											<span className="text-portal-muted font-mono text-xs tabular-nums sm:col-span-3 sm:text-right">
												{sub.realizedT} / {sub.allocatedT}
											</span>
											<span className="text-portal-fg font-mono text-xs font-medium tabular-nums sm:col-span-3 sm:text-right">
												{sub.percent.toFixed(1).replace('.', ',')}% terserap
											</span>
										</div>
									))}
								</div>
							</div>

							<div className="bg-portal-bg flex flex-wrap items-center justify-between gap-4 border border-white/10 px-5 py-4">
								<div className="space-y-0.5">
									<p className="text-portal-muted text-xs font-medium">Catatan akuntabilitas</p>
									<p className="text-portal-fg text-sm font-medium">{activeSector.auditNote}</p>
								</div>
								<button
									type="button"
									onClick={() => onOpenSectorDoc(activeSector)}
									className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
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
