import { RiCloseLine, RiFileTextLine, RiSearchLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterJdihRegulations } from '../model';
import { JDIH_REGULATIONS } from '../model.civic-data';
import type { JdihRegulation } from '../model.types';

const JDIH_TYPES = ['Semua Regulasi', 'Perda', 'Pergub', 'Raperda'] as const;

interface TransparencyJdihSectionProps {
	onSelectRegulation: (regulation: JdihRegulation) => void;
}

export function TransparencyJdihSection({ onSelectRegulation }: TransparencyJdihSectionProps) {
	const [jdihType, setJdihType] = useState<(typeof JDIH_TYPES)[number]>('Semua Regulasi');
	const [jdihQuery, setJdihQuery] = useState('');

	const visibleRegulations = useMemo(
		() => filterJdihRegulations(JDIH_REGULATIONS, jdihType, jdihQuery),
		[jdihType, jdihQuery]
	);

	return (
		<section
			id="jdih"
			aria-labelledby="jdih-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-16">
					<div className="max-w-xl space-y-3">
						<p className="font-mono text-xs text-[#8E8E95]">
							04. JDIH · Jaringan Dokumentasi &amp; Informasi Hukum
						</p>
						<h2
							id="jdih-heading"
							className="font-display text-[clamp(1.85rem,3.2vw,2.8rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Cari Perda, Pergub &amp; draf regulasi yang berlaku.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:items-end">
						<div
							role="group"
							aria-label="Saring regulasi JDIH berdasarkan jenis"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
						>
							{JDIH_TYPES.map((type) => {
								const isActive = jdihType === type;
								return (
									<button
										key={type}
										type="button"
										aria-pressed={isActive}
										onClick={() => setJdihType(type)}
										className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
											isActive
												? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{type}
									</button>
								);
							})}
						</div>

						<div className="flex w-full items-center gap-3 sm:w-auto">
							<div className="flex w-full items-center border border-white/15 bg-[#131316] focus-within:border-[#FF4D24] sm:w-72">
								<label htmlFor="jdih-search-input" className="sr-only">
									Cari peraturan daerah atau peraturan gubernur
								</label>
								<RiSearchLine
									className="ml-3 h-3.5 w-3.5 shrink-0 text-[#8E8E95]"
									aria-hidden="true"
								/>
								<input
									id="jdih-search-input"
									type="search"
									value={jdihQuery}
									onChange={(event) => setJdihQuery(event.target.value)}
									placeholder="Cari: pajak, PPDB, SP4N, UMKM..."
									className="h-9 w-full bg-transparent px-2.5 text-xs text-[#F4F4F0] placeholder:text-[#71717A] focus:outline-none"
								/>
								{jdihQuery && (
									<button
										type="button"
										aria-label="Hapus pencarian regulasi"
										onClick={() => setJdihQuery('')}
										className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#8E8E95] hover:text-[#F4F4F0]"
									>
										<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								)}
							</div>
							<span
								data-testid="jdih-count"
								className="font-mono text-xs whitespace-nowrap text-[#8E8E95] tabular-nums"
							>
								{visibleRegulations.length} aturan
							</span>
						</div>
					</div>
				</div>

				{visibleRegulations.length > 0 ? (
					<div className="divide-y divide-white/10">
						{visibleRegulations.map((reg) => (
							<div
								key={reg.id}
								className="grid grid-cols-1 gap-4 px-6 py-6 transition-colors hover:bg-[#111114] lg:grid-cols-12 lg:items-center lg:px-10"
							>
								<div className="space-y-1 lg:col-span-3">
									<p className="font-mono text-xs font-medium text-[#FF4D24] tabular-nums">
										{reg.number}
									</p>
									<p className="font-mono text-xs text-[#8E8E95]">
										{reg.status} · {reg.topic}
									</p>
								</div>

								<div className="space-y-1 lg:col-span-6">
									<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0] sm:text-lg">
										{reg.title}
									</h3>
									<p className="text-xs leading-relaxed text-[#8E8E95]">{reg.summary}</p>
								</div>

								<div className="flex items-center justify-between gap-3 lg:col-span-3 lg:justify-end">
									<span className="text-xs text-[#8E8E95] lg:hidden">{reg.unit}</span>
									<button
										type="button"
										onClick={() => onSelectRegulation(reg)}
										className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
									>
										<RiFileTextLine className="h-3.5 w-3.5" aria-hidden="true" />
										<span>Baca Pokok Aturan</span>
									</button>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="px-6 py-10 text-sm text-[#8E8E95] lg:px-10">
						Tidak ditemukan regulasi yang cocok dengan kata kunci &ldquo;{jdihQuery}&rdquo;.
					</div>
				)}
			</div>
		</section>
	);
}
