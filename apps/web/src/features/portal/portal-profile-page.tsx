import { RiArrowRightUpLine, RiCloseLine, RiSearchLine } from '@remixicon/react';
import { useState } from 'react';
import { filterOpdAgencies } from './model';
import {
	ACCESSIBILITY_COMMITMENT,
	OFFLINE_SERVICE_COUNTERS,
	UU_PDP_RIGHTS
} from './model.civic-data';
import {
	GOV_IMAGES,
	HISTORY_MILESTONES,
	OPD_CLUSTERS,
	OPD_DIRECTORY,
	PROFILE_LEADERS,
	REGIONAL_STATS,
	VISION_MISSION
} from './model.data';
import type { LeaderProfile, OpdAgency, OpdCluster } from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { ResilientImage } from './resilient-image';
import { Reveal } from './reveal';

function LeaderProfileCard({ leader, delayMs }: { leader: LeaderProfile; delayMs: number }) {
	return (
		<Reveal delayMs={delayMs} className="flex flex-col justify-between gap-8 p-6 lg:p-10">
			<div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
				<div className="aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#131316] sm:col-span-5">
					<ResilientImage
						src={leader.portrait}
						alt={leader.portraitAlt}
						title={leader.name}
						className="h-full w-full"
						imgClassName="object-top"
					/>
				</div>

				<div className="flex flex-col justify-between gap-5 sm:col-span-7">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{leader.role}</p>
						<h3 className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-[#F4F4F0]">
							{leader.name}
						</h3>
						<p className="font-mono text-xs text-[#8E8E95]">{leader.term}</p>
					</div>

					<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
						<div className="py-3">
							<dt className="text-[#8E8E95]">Pendidikan Terakhir</dt>
							<dd className="mt-1 font-medium text-[#D4D4D8]">{leader.education}</dd>
						</div>
						<div className="py-3">
							<dt className="text-[#8E8E95]">Rekam Jejak Pengabdian</dt>
							<dd className="mt-1 leading-relaxed text-[#D4D4D8]">{leader.previousRole}</dd>
						</div>
					</dl>
				</div>
			</div>

			<blockquote className="border-t border-white/10 pt-6">
				<p className="font-mono text-xs text-[#8E8E95]">Sambutan Resmi</p>
				<p className="mt-3 text-[15px] leading-relaxed text-[#D4D4D8]">
					&ldquo;{leader.statement}&rdquo;
				</p>
			</blockquote>
		</Reveal>
	);
}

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

export function PortalProfilePage() {
	const { navigate } = usePortal();
	const [activeCluster, setActiveCluster] = useState<OpdCluster>('Semua Unit');
	const [opdQuery, setOpdQuery] = useState('');

	const visibleAgencies = filterOpdAgencies(OPD_DIRECTORY, activeCluster, opdQuery);

	return (
		<div className="bg-[#0B0B0C]">
			<PortalPageHero
				indexLabel="Halaman 01 · Profil Kelembagaan"
				breadcrumbLabel="Profil Pemerintah"
				eyebrow="Pemerintah Provinsi Sulawesi Tengah · RPJMD 2025–2030"
				mutedHeadline="Profil kelembagaan dan kepemimpinan daerah."
				primaryHeadline="Mandat pelayanan yang terbuka, terukur, dan melayani 13 kabupaten/kota."
				description="Mengenal arah kebijakan pembangunan daerah, jajaran pimpinan provinsi, struktur perangkat daerah (OPD), serta tonggak transformasi layanan publik."
				onNavigate={navigate}
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => navigate('/media')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
						>
							<span>Lihat Kegiatan Pimpinan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/transparansi')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
						>
							<span>Laporan APBD 2026</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			<section
				aria-label="Ringkasan wilayah dan capaian daerah"
				className="border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px]">
					<dl className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
						{REGIONAL_STATS.map((stat) => (
							<div key={stat.label} className="space-y-2 px-6 py-8 lg:px-10">
								<dt className="font-mono text-xs text-[#8E8E95]">{stat.label}</dt>
								<dd className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
									{stat.value}
								</dd>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{stat.detail}</p>
							</div>
						))}
					</dl>
				</div>
			</section>

			<section aria-labelledby="pimpinan-heading" className="border-b border-white/10 bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-16">
						<div className="max-w-xl space-y-3">
							<p className="font-mono text-xs text-[#8E8E95]">
								01. Pimpinan Daerah &amp; Sambutan Resmi
							</p>
							<h2
								id="pimpinan-heading"
								className="font-display text-[clamp(1.85rem,3.2vw,2.8rem)] leading-[1.04] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Kepala daerah &amp; komitmen pelayanan publik.
							</h2>
						</div>
						<p className="font-mono text-xs text-[#8E8E95]">
							Periode Pemerintahan 2025 – 2030 · Provinsi Sulawesi Tengah
						</p>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
						{PROFILE_LEADERS.map((leader, idx) => (
							<LeaderProfileCard key={leader.id} leader={leader} delayMs={idx * 70} />
						))}
					</div>
				</div>
			</section>

			<section aria-labelledby="visi-misi-heading" className="border-b border-white/10">
				<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-8 border-b border-white/10 bg-[#0F0F12] px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
						<div className="space-y-5">
							<p className="font-mono text-xs text-[#FF4D24]">
								02. Visi &amp; Misi · {VISION_MISSION.period}
							</p>
							<h2
								id="visi-misi-heading"
								className="font-display text-[clamp(1.75rem,3vw,2.55rem)] leading-[1.08] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								&ldquo;{VISION_MISSION.vision}&rdquo;
							</h2>
						</div>

						<div className="space-y-3">
							<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
								<ResilientImage
									src={GOV_IMAGES.civicHall}
									alt="Gedung Kantor Gubernur Provinsi Sulawesi Tengah di Palu pada senja hari"
									title="Kantor Gubernur Provinsi Sulawesi Tengah"
									className="h-full w-full"
								/>
							</div>
							<p className="font-mono text-xs text-[#8E8E95]">
								Kantor Gubernur Provinsi Sulawesi Tengah · Jl. Dr. Sam Ratulangi No. 101, Palu
							</p>
						</div>
					</div>

					<div className="divide-y divide-white/10 lg:col-span-7">
						{VISION_MISSION.missions.map((mission) => (
							<div
								key={mission.index}
								className="grid grid-cols-1 gap-4 px-6 py-8 sm:grid-cols-12 lg:px-12 lg:py-9"
							>
								<div className="font-mono text-xs font-medium text-[#FF4D24] tabular-nums sm:col-span-2">
									Misi {mission.index}.
								</div>
								<div className="space-y-2 sm:col-span-10">
									<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
										{mission.title}
									</h3>
									<p className="max-w-xl text-sm leading-relaxed text-[#8E8E95]">
										{mission.description}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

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
								<p
									data-testid="opd-count"
									className="font-mono text-xs text-[#8E8E95] tabular-nums"
								>
									{visibleAgencies.length} dari {OPD_DIRECTORY.length} perangkat daerah
								</p>
							</div>
						</div>
					</div>

					{visibleAgencies.length > 0 ? (
						<div className="divide-y divide-white/10">
							{visibleAgencies.map((agency) => (
								<OpdAgencyRow
									key={agency.id}
									agency={agency}
									onOpenServices={() => navigate('/layanan')}
								/>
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

			<section aria-labelledby="sejarah-heading" className="bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px]">
					<div className="border-b border-white/10 px-6 py-12 lg:px-10 lg:py-14">
						<p className="font-mono text-xs text-[#8E8E95]">
							04. Sejarah &amp; Tonggak Transformasi Pemerintahan
						</p>
						<h2
							id="sejarah-heading"
							className="font-display mt-3 text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
						>
							Jejak kelembagaan menuju pemerintahan digital.
						</h2>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
						{HISTORY_MILESTONES.map((item) => (
							<div key={item.year} className="space-y-3 px-6 py-8 lg:px-8 lg:py-10">
								<p className="font-display text-3xl font-bold tracking-[-0.03em] text-[#FF4D24] tabular-nums">
									{item.year}
								</p>
								<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
									{item.title}
								</h3>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{item.summary}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section
				id="loket-luring"
				aria-labelledby="loket-heading"
				className="border-t border-white/10 bg-[#0E0E11]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
						<div className="max-w-2xl space-y-2">
							<p className="font-mono text-xs text-[#FF4D24]">
								05. Akses Tatap Muka, Telepon &amp; Pendampingan Digital
							</p>
							<h2
								id="loket-heading"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
							>
								Loket luring bagi warga tanpa internet atau butuh pendampingan.
							</h2>
						</div>
						<p className="font-mono text-xs text-[#8E8E95]">
							Darurat 112 · Medis 119 · Telepon Kantor (0451) 421111
						</p>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
						{OFFLINE_SERVICE_COUNTERS.map((counter) => (
							<div key={counter.id} className="flex flex-col justify-between gap-5 p-6 lg:p-8">
								<div className="space-y-2.5">
									<p className="font-mono text-xs text-[#FF4D24]">{counter.region}</p>
									<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
										{counter.name}
									</h3>
									<p className="text-xs leading-relaxed text-[#D4D4D8]">{counter.address}</p>
									<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
										{counter.hours} · {counter.phone}
									</p>
								</div>
								<div className="space-y-2 border-t border-white/10 pt-4 text-xs">
									<p className="text-[#A1A1AA]">{counter.assistedDigital}</p>
									<p className="font-mono text-[11px] text-[#8E8E95]">
										Layanan: {counter.services}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			<section
				id="privasi-aksesibilitas"
				aria-labelledby="privasi-heading"
				className="border-t border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
					<div className="space-y-6 border-b border-white/10 p-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
						<div className="space-y-2">
							<p className="font-mono text-xs text-[#FF4D24]">
								06. Kebijakan Privasi &amp; Hak Data Pribadi (UU PDP No. 27 Tahun 2022)
							</p>
							<h2
								id="privasi-heading"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]"
							>
								Bagaimana kami melindungi data pribadi warga.
							</h2>
						</div>

						<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
							{UU_PDP_RIGHTS.map((right) => (
								<div
									key={right.index}
									className="space-y-1.5 border border-white/10 bg-[#111114] p-4"
								>
									<p className="font-mono text-xs text-[#FF4D24] tabular-nums">{right.index}.</p>
									<h3 className="font-display text-sm font-bold text-[#F4F4F0]">{right.title}</h3>
									<p className="text-xs leading-relaxed text-[#8E8E95]">{right.detail}</p>
								</div>
							))}
						</div>
					</div>

					<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:col-span-5 lg:p-10">
						<div className="space-y-4">
							<p className="font-mono text-xs text-[#FF4D24]">Pernyataan Aksesibilitas Digital</p>
							<h3 className="font-display text-xl font-bold text-[#F4F4F0]">
								{ACCESSIBILITY_COMMITMENT.standard}
							</h3>
							<ul className="space-y-3 border-y border-white/10 py-4 text-xs text-[#D4D4D8]">
								{ACCESSIBILITY_COMMITMENT.features.map((feat, idx) => (
									<li key={feat} className="flex items-baseline gap-2.5">
										<span className="font-mono text-[#FF4D24] tabular-nums">0{idx + 1}.</span>
										<span className="leading-relaxed">{feat}</span>
									</li>
								))}
							</ul>
							<p className="text-xs leading-relaxed text-[#8E8E95]">
								{ACCESSIBILITY_COMMITMENT.alternativeFormatContact}
							</p>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
