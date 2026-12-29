import {
	RiArrowRightUpLine,
	RiCheckLine,
	RiCloseLine,
	RiDownloadLine,
	RiFileTextLine,
	RiSearchLine
} from '@remixicon/react';
import { useMemo, useState } from 'react';
import {
	computeBudgetUtilization,
	filterByCategory,
	filterJdihRegulations,
	formatBillionRupiah,
	generateCsvContent
} from './model';
import {
	AUDITED_FINANCIAL_REPORTS,
	JDIH_REGULATIONS,
	LPSE_TENDERS,
	OPEN_DATASETS
} from './model.civic-data';
import { APBD_SECTORS, UMKM_CATEGORIES, UMKM_PRODUCTS } from './model.data';
import type { OpenDataset, UmkmCategory, UmkmProduct } from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { ResilientImage } from './resilient-image';
import { Reveal } from './reveal';

const JDIH_TYPES = ['Semua Regulasi', 'Perda', 'Pergub', 'Raperda'] as const;

interface UmkmCardProps {
	product: UmkmProduct;
	index: number;
	onSelect: (product: UmkmProduct) => void;
}

function UmkmShowcaseCard({ product, index, onSelect }: UmkmCardProps) {
	return (
		<Reveal
			delayMs={index * 50}
			className={`group flex flex-col justify-between gap-6 p-6 lg:p-10 ${
				index % 2 === 0 ? 'md:border-r md:border-white/10' : ''
			}`}
		>
			<div className="space-y-5">
				<div className="aspect-[4/3] w-full overflow-hidden border border-white/10 bg-[#131316]">
					<ResilientImage
						src={product.image!}
						alt={product.imageAlt ?? product.name}
						title={product.name}
						className="h-full w-full"
						imgClassName="reveal-media transition-transform duration-700 ease-out group-hover:scale-[1.02]"
					/>
				</div>

				<div className="space-y-2.5">
					<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
						<span className="text-[#FF4D24]">{product.category}</span>
						<span aria-hidden="true">·</span>
						<span>{product.region}</span>
						<span aria-hidden="true">·</span>
						<span>{product.nibStatus}</span>
					</div>

					<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
						{product.name}
					</h3>

					<p className="text-sm leading-relaxed text-[#8E8E95]">{product.description}</p>
				</div>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
				<div className="space-y-0.5">
					<p className="text-xs font-medium text-[#D4D4D8]">{product.producer}</p>
					<p className="font-mono text-xs text-[#8E8E95] tabular-nums">{product.priceRange}</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(product)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
				>
					<span>Detail {product.code}</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

function UmkmDirectoryCard({ product, index, onSelect }: UmkmCardProps) {
	return (
		<Reveal
			delayMs={index * 50}
			className={`flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:p-10 ${
				index % 2 === 0 ? 'md:border-r md:border-white/10' : ''
			}`}
		>
			<div className="space-y-3">
				<div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#8E8E95]">
					<span>
						<span className="text-[#FF4D24]">{product.code}</span> · {product.category}
					</span>
					<span>{product.region}</span>
				</div>

				<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
					{product.name}
				</h3>

				<p className="text-sm leading-relaxed text-[#8E8E95]">{product.description}</p>

				<p className="font-mono text-xs text-[#A1A1AA]">{product.nibStatus}</p>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
				<div className="space-y-0.5">
					<p className="text-xs font-medium text-[#D4D4D8]">{product.producer}</p>
					<p className="font-mono text-xs text-[#8E8E95] tabular-nums">{product.priceRange}</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(product)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
				>
					<span>Detail {product.code}</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

export function PortalTransparencyPage() {
	const { navigate, openModal } = usePortal();

	const [activeSectorIndex, setActiveSectorIndex] = useState(0);
	const [activeUmkmCategory, setActiveUmkmCategory] = useState<UmkmCategory>('Semua Produk');
	const [jdihType, setJdihType] = useState<(typeof JDIH_TYPES)[number]>('Semua Regulasi');
	const [jdihQuery, setJdihQuery] = useState('');
	const [expandedDatasetId, setExpandedDatasetId] = useState<string | null>(
		OPEN_DATASETS[0]?.id ?? null
	);
	const [downloadedId, setDownloadedId] = useState<string | null>(null);

	const activeSector = APBD_SECTORS[activeSectorIndex] ?? APBD_SECTORS[0]!;
	const utilizationPercent = computeBudgetUtilization(
		activeSector.realizedBillion,
		activeSector.allocatedBillion
	);

	const visibleProducts = useMemo(
		() => filterByCategory(UMKM_PRODUCTS, activeUmkmCategory, 'Semua Produk'),
		[activeUmkmCategory]
	);

	const featuredProducts = visibleProducts.filter((product) => Boolean(product.image));
	const directoryProducts = visibleProducts.filter((product) => !product.image);

	const visibleRegulations = useMemo(
		() => filterJdihRegulations(JDIH_REGULATIONS, jdihType, jdihQuery),
		[jdihType, jdihQuery]
	);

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
		<>
			<PortalPageHero
				indexLabel="Halaman 05 · Transparansi & Data Terbuka"
				breadcrumbLabel="Transparansi & Data"
				eyebrow="APBD · LKPD WTP · JDIH Hukum · LPSE · Satu Data CSV"
				mutedHeadline="Uang rakyat, regulasi, dan pengadaan terbuka."
				primaryHeadline="Periksa belanja APBD, cari Perda, cek tender LPSE, dan unduh CSV."
				description="Seluruh laporan keuangan audited, regulasi daerah (JDIH), rencana pengadaan (LPSE), dataset terbuka siap olah, dan katalog UMKM terverifikasi NIB dapat diakses tanpa login."
				aside={
					<button
						type="button"
						onClick={() => navigate('/ppid')}
						className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
					>
						<span>Buka Arsip &amp; Formulir PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				}
			/>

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
									<p className="font-mono text-xs text-[#8E8E95]">
										Rincian program prioritas sektor
									</p>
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
										onClick={() => openModal({ kind: 'sectorDoc', data: activeSector })}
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

			<section
				id="umkm"
				aria-labelledby="umkm-heading"
				className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-20">
						<div className="max-w-xl space-y-4">
							<p className="font-mono text-xs text-[#8E8E95]">
								02. Etalase Ekonomi Daerah · Diskop &amp; UKM
							</p>
							<h2
								id="umkm-heading"
								className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Produk unggulan koperasi &amp; UMKM terkurasi.
							</h2>
						</div>

						<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
							<div
								role="group"
								aria-label="Saring katalog produk UMKM"
								className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
							>
								{UMKM_CATEGORIES.map((category) => {
									const isActive = activeUmkmCategory === category;
									return (
										<button
											key={category}
											type="button"
											aria-pressed={isActive}
											onClick={() => setActiveUmkmCategory(category)}
											className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
												isActive
													? 'bg-[#F4F4F0] text-[#0B0B0C]'
													: 'text-[#8E8E95] hover:text-[#F4F4F0]'
											}`}
										>
											{category}
										</button>
									);
								})}
							</div>
							<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
								{visibleProducts.length} produk binaan terverifikasi NIB
							</p>
						</div>
					</div>

					<div className="divide-y divide-white/10">
						{featuredProducts.length > 0 && (
							<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-y-0">
								{featuredProducts.map((product, idx) => (
									<UmkmShowcaseCard
										key={product.id}
										product={product}
										index={idx}
										onSelect={(product) => openModal({ kind: 'umkm', data: product })}
									/>
								))}
							</div>
						)}

						{directoryProducts.length > 0 && (
							<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-y-0">
								{directoryProducts.map((product, idx) => (
									<UmkmDirectoryCard
										key={product.id}
										product={product}
										index={idx}
										onSelect={(product) => openModal({ kind: 'umkm', data: product })}
									/>
								))}
							</div>
						)}
					</div>
				</div>
			</section>

			<section aria-labelledby="lkpd-heading" className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-10 lg:flex-row lg:items-end lg:px-10">
						<div className="space-y-2">
							<p className="font-mono text-xs text-[#FF4D24]">
								03. Laporan Keuangan Audited · LKPD, LRA, LAK &amp; Neraca
							</p>
							<h2
								id="lkpd-heading"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
							>
								Pertanggungjawaban keuangan daerah dalam format HTML terbuka.
							</h2>
						</div>
						<button
							type="button"
							onClick={() => navigate('/ppid')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Arsip Lengkap di PPID</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
						{AUDITED_FINANCIAL_REPORTS.map((report) => (
							<div key={report.id} className="flex flex-col justify-between gap-6 p-6 lg:p-10">
								<div className="space-y-3">
									<p className="font-mono text-xs text-[#8E8E95]">
										<span className="text-[#FF4D24]">{report.code}</span> · {report.period}
									</p>
									<h3 className="font-display text-xl leading-snug font-bold text-[#F4F4F0]">
										{report.title}
									</h3>
									<p className="text-xs leading-relaxed text-[#8E8E95]">{report.summary}</p>
									<p className="font-mono text-xs text-[#D4D4D8]">{report.auditorOpinion}</p>
								</div>

								<dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
									{report.highlights.map((item) => (
										<div key={item.label}>
											<dt className="text-[11px] text-[#8E8E95]">{item.label}</dt>
											<dd className="font-display mt-1 text-lg font-bold text-[#F4F4F0] tabular-nums">
												{item.value}
											</dd>
										</div>
									))}
								</dl>
							</div>
						))}
					</div>
				</div>
			</section>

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
											onClick={() => openModal({ kind: 'regulation', data: reg })}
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

			<section
				id="lpse"
				aria-labelledby="lpse-heading"
				className="scroll-mt-16 border-b border-white/10 bg-[#0E0E11]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
						<div className="max-w-xl space-y-2">
							<p className="font-mono text-xs text-[#FF4D24]">
								05. Pengadaan Barang &amp; Jasa · LPSE &amp; RUP 2026
							</p>
							<h2
								id="lpse-heading"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
							>
								Rencana pengadaan, nilai HPS, dan pemenang kontrak terbuka.
							</h2>
						</div>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
							{LPSE_TENDERS.length} paket strategis tahun anggaran 2026
						</p>
					</div>

					<div className="divide-y divide-white/10">
						{LPSE_TENDERS.map((tender) => (
							<div
								key={tender.id}
								className="grid grid-cols-1 gap-4 px-6 py-6 transition-colors hover:bg-[#131316] lg:grid-cols-12 lg:items-center lg:px-10"
							>
								<div className="space-y-1 lg:col-span-2">
									<p className="font-mono text-xs text-[#FF4D24] tabular-nums">{tender.code}</p>
									<p className="text-xs text-[#8E8E95]">{tender.method}</p>
								</div>

								<div className="space-y-1 lg:col-span-4">
									<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
										{tender.packageName}
									</h3>
									<p className="text-xs text-[#8E8E95]">{tender.agency}</p>
								</div>

								<div className="space-y-1 text-xs lg:col-span-3">
									<p className="text-[#8E8E95]">Pemenang / Tahapan</p>
									<p className="font-medium text-[#D4D4D8]">{tender.winner}</p>
								</div>

								<div className="flex flex-wrap items-baseline justify-between gap-2 lg:col-span-3 lg:flex-col lg:items-end">
									<p className="font-mono text-xs text-[#F4F4F0] tabular-nums">
										Kontrak: {tender.contractValue}{' '}
										<span className="text-[#8E8E95]">(HPS {tender.hpsBillion})</span>
									</p>
									<p className="font-mono text-xs text-[#D4D4D8]">{tender.status}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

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
		</>
	);
}
