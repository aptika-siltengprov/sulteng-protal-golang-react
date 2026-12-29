import { RiArrowRightUpLine, RiCloseLine, RiSearchLine } from '@remixicon/react';
import { useState } from 'react';
import { filterOpdAgencies } from '../model';
import { OPD_CLUSTERS, OPD_DIRECTORY } from '../model.data';
import type { OpdAgency, OpdCluster } from '../model.types';

function OpdAgencyRow({
	agency,
	onOpenServices
}: {
	agency: OpdAgency;
	onOpenServices: () => void;
}) {
	return (
		<div className="grid grid-cols-1 gap-5 px-6 py-6 transition-colors hover:bg-[#111114] lg:grid-cols-12 lg:items-start lg:px-10">
			<div className="space-y-1 lg:col-span-2">
				<p className="font-mono text-xs font-medium text-[#FF4D24] tabular-nums">{agency.code}</p>
				<p className="text-xs text-[#8E8E95]">{agency.cluster}</p>
			</div>

			<div className="space-y-1.5 lg:col-span-5">
				<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
					{agency.name}
				</h3>
				<p className="text-xs leading-relaxed text-[#8E8E95]">{agency.mandate}</p>
			</div>

			<div className="space-y-1 text-xs lg:col-span-3">
				<p className="font-medium text-[#D4D4D8]">{agency.headName}</p>
				<p className="text-[#8E8E95]">{agency.address}</p>
				<p className="font-mono text-[#8E8E95] tabular-nums">{agency.phone}</p>
			</div>

			<div className="flex items-center justify-between gap-3 lg:col-span-2 lg:flex-col lg:items-end">
				<p className="font-mono text-xs text-[#D4D4D8] tabular-nums">
					{agency.serviceCount} layanan aktif
				</p>
				<button
					type="button"
					onClick={onOpenServices}
					className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
				>
					<span>Lihat Layanan</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</div>
	);
}

interface ProfileOpdSectionProps {
	onOpenServices: () => void;
}

export function ProfileOpdSection({ onOpenServices }: ProfileOpdSectionProps) {
	const [activeCluster, setActiveCluster] = useState<OpdCluster>('Semua Unit');
	const [opdQuery, setOpdQuery] = useState('');

	const visibleAgencies = filterOpdAgencies(OPD_DIRECTORY, activeCluster, opdQuery);

	return (
		<section aria-labelledby="opd-heading" className="border-b border-white/10 bg-[#0B0B0C]">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-16">
					<div className="max-w-xl space-y-3">
						<p className="font-mono text-xs text-[#8E8E95]">
							03. Struktur Organisasi &amp; Perangkat Daerah (OPD)
						</p>
						<h2
							id="opd-heading"
							className="font-display text-[clamp(1.85rem,3.3vw,2.9rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Direktori dinas, badan, dan unit pelaksana teknis.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:items-end">
						<div
							role="group"
							aria-label="Saring perangkat daerah berdasarkan rumpun"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
						>
							{OPD_CLUSTERS.map((cluster) => {
								const isActive = activeCluster === cluster;
								return (
									<button
										key={cluster}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveCluster(cluster)}
										className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
											isActive
												? 'bg-[#F4F4F0] text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{cluster}
									</button>
								);
							})}
						</div>

						<div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
							<div className="relative flex w-full items-center border border-white/15 bg-[#131316] focus-within:border-[#FF4D24] sm:w-72">
								<label htmlFor="opd-search-input" className="sr-only">
									Cari perangkat daerah atau nama kepala dinas
								</label>
								<RiSearchLine
									className="ml-3 h-3.5 w-3.5 shrink-0 text-[#8E8E95]"
									aria-hidden="true"
								/>
								<input
									id="opd-search-input"
									type="search"
									value={opdQuery}
									onChange={(event) => setOpdQuery(event.target.value)}
									placeholder="Cari nama dinas atau pimpinan..."
									className="h-9 w-full bg-transparent px-2.5 text-xs text-[#F4F4F0] placeholder:text-[#71717A] focus:outline-none"
								/>
								{opdQuery && (
									<button
										type="button"
										aria-label="Hapus pencarian perangkat daerah"
										onClick={() => setOpdQuery('')}
										className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#8E8E95] hover:text-[#F4F4F0]"
									>
										<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								)}
							</div>
							<p data-testid="opd-count" className="font-mono text-xs text-[#8E8E95] tabular-nums">
								{visibleAgencies.length} dari {OPD_DIRECTORY.length} perangkat daerah
							</p>
						</div>
					</div>
				</div>

				{visibleAgencies.length > 0 ? (
					<div className="divide-y divide-white/10">
						{visibleAgencies.map((agency) => (
							<OpdAgencyRow key={agency.id} agency={agency} onOpenServices={onOpenServices} />
						))}
					</div>
				) : (
					<div className="flex flex-col items-start justify-between gap-4 px-6 py-12 sm:flex-row sm:items-center lg:px-10">
						<p className="text-sm text-[#8E8E95]">
							Tidak ditemukan perangkat daerah yang cocok dengan kata kunci &ldquo;{opdQuery}
							&rdquo;.
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveCluster('Semua Unit');
								setOpdQuery('');
							}}
							className="inline-flex h-9 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] hover:border-[#FF4D24]"
						>
							Reset Pencarian
						</button>
					</div>
				)}
			</div>
		</section>
	);
}
