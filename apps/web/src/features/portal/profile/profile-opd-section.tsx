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
		<div className="hover:bg-portal-surface-hover grid grid-cols-1 gap-5 px-6 py-6 transition-colors lg:grid-cols-12 lg:items-start lg:px-10">
			<div className="space-y-1 lg:col-span-2">
				<p className="text-portal-accent font-mono text-xs font-medium tabular-nums">
					{agency.code}
				</p>
				<p className="text-portal-muted text-xs">{agency.cluster}</p>
			</div>

			<div className="space-y-1.5 lg:col-span-5">
				<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
					{agency.name}
				</h3>
				<p className="text-portal-muted text-xs leading-relaxed">{agency.mandate}</p>
			</div>

			<div className="space-y-1 text-xs lg:col-span-3">
				<p className="text-portal-fg-secondary font-medium">{agency.headName}</p>
				<p className="text-portal-muted">{agency.address}</p>
				<p className="text-portal-muted font-mono tabular-nums">{agency.phone}</p>
			</div>

			<div className="flex items-center justify-between gap-3 lg:col-span-2 lg:flex-col lg:items-end">
				<p className="text-portal-fg-secondary font-mono text-xs tabular-nums">
					{agency.serviceCount} layanan aktif
				</p>
				<button
					type="button"
					onClick={onOpenServices}
					className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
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
		<section aria-labelledby="opd-heading" className="bg-portal-bg border-b border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-16">
					<div className="max-w-xl space-y-3">
						<p className="text-portal-muted font-mono text-xs">
							03. Struktur Organisasi &amp; Perangkat Daerah (OPD)
						</p>
						<h2
							id="opd-heading"
							className="font-display text-portal-fg text-[clamp(1.85rem,3.3vw,2.9rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							Direktori dinas, badan, dan unit pelaksana teknis.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:items-end">
						<div
							role="group"
							aria-label="Saring perangkat daerah berdasarkan rumpun"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1"
						>
							{OPD_CLUSTERS.map((cluster) => {
								const isActive = activeCluster === cluster;
								return (
									<button
										key={cluster}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveCluster(cluster)}
										className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
											isActive
												? 'bg-portal-fg text-portal-bg'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{cluster}
									</button>
								);
							})}
						</div>

						<div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
							<div className="bg-portal-elevated focus-within:border-portal-accent relative flex w-full items-center border border-white/15 sm:w-72">
								<label htmlFor="opd-search-input" className="sr-only">
									Cari perangkat daerah atau nama kepala dinas
								</label>
								<RiSearchLine
									className="text-portal-muted ml-3 h-3.5 w-3.5 shrink-0"
									aria-hidden="true"
								/>
								<input
									id="opd-search-input"
									type="search"
									value={opdQuery}
									onChange={(event) => setOpdQuery(event.target.value)}
									placeholder="Cari nama dinas atau pimpinan..."
									className="text-portal-fg placeholder:text-portal-subtle h-9 w-full bg-transparent px-2.5 text-xs focus:outline-none"
								/>
								{opdQuery && (
									<button
										type="button"
										aria-label="Hapus pencarian perangkat daerah"
										onClick={() => setOpdQuery('')}
										className="text-portal-muted hover:text-portal-fg inline-flex h-9 w-8 cursor-pointer items-center justify-center"
									>
										<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								)}
							</div>
							<p
								data-testid="opd-count"
								className="text-portal-muted font-mono text-xs tabular-nums"
							>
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
						<p className="text-portal-muted text-sm">
							Tidak ditemukan perangkat daerah yang cocok dengan kata kunci &ldquo;{opdQuery}
							&rdquo;.
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveCluster('Semua Unit');
								setOpdQuery('');
							}}
							className="text-portal-fg hover:border-portal-accent inline-flex h-9 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold"
						>
							Reset Pencarian
						</button>
					</div>
				)}
			</div>
		</section>
	);
}
