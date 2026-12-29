import { RiArrowRightUpLine, RiCloseLine, RiSearchLine, RiShieldCheckLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterServices } from './model';
import { SERVICE_CHARTER_STATEMENT } from './model.civic-data';
import {
	CITIZEN_PERSONAS,
	LIFE_EVENT_STAGES,
	PUBLIC_SERVICES,
	SERVICE_CATEGORIES
} from './model.data';
import type {
	CitizenPersona,
	LifeEventStage,
	PublicServiceItem,
	ServiceCategory
} from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { Reveal } from './reveal';

interface ServiceCardProps {
	service: PublicServiceItem;
	index: number;
	totalVisible: number;
	onSelect: (service: PublicServiceItem) => void;
}

function ServiceCard({ service, index, totalVisible, onSelect }: ServiceCardProps) {
	const isWideRowLeft = index % 4 === 0 || index % 4 === 3;
	const isLeftCol = index % 2 === 0;
	const colClass =
		totalVisible === 1
			? 'lg:col-span-12 border-b border-white/10'
			: isWideRowLeft
				? `lg:col-span-7 ${isLeftCol ? 'lg:border-r' : ''} border-b border-white/10`
				: `lg:col-span-5 ${isLeftCol ? 'lg:border-r' : ''} border-b border-white/10`;

	return (
		<Reveal
			delayMs={index * 40}
			className={`flex flex-col justify-between gap-7 p-6 lg:p-10 ${colClass} ${
				service.featured ? 'bg-[#0F0F12]' : 'bg-[#0B0B0C]'
			}`}
		>
			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#8E8E95]">
					<span>
						<span className="text-[#FF4D24] tabular-nums">{service.index}.</span>{' '}
						{service.lifeEvent} · {service.jurisdiction}
					</span>
					<span className="text-[#D4D4D8] tabular-nums">{service.sla}</span>
				</div>

				<h3 className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-[#F4F4F0]">
					{service.title}
				</h3>

				<p className="max-w-xl text-sm leading-relaxed text-[#8E8E95]">{service.summary}</p>

				<dl className="grid grid-cols-1 gap-3 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
					<div>
						<dt className="font-mono text-[11px] text-[#8E8E95]">Biaya / Tarif</dt>
						<dd className="mt-1 font-medium text-[#F4F4F0]">{service.fee}</dd>
					</div>
					<div>
						<dt className="font-mono text-[11px] text-[#8E8E95]">Produk Layanan</dt>
						<dd className="mt-1 text-[#D4D4D8]">{service.serviceProduct}</dd>
					</div>
					<div>
						<dt className="font-mono text-[11px] text-[#8E8E95]">Kewenangan</dt>
						<dd className="mt-1 text-[#A1A1AA]">{service.jurisdictionNote}</dd>
					</div>
				</dl>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="space-y-0.5 text-xs">
					<p className="font-medium text-[#D4D4D8]">{service.agency}</p>
					<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
						{service.requirements.length} syarat dokumen · {service.procedures.length} langkah
						prosedur · HTML Terbuka
					</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(service)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors duration-150 hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24]"
				>
					<span>{service.actionLabel}</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

export function PortalServicesPage() {
	const { navigate, goToRequestForm, openModal } = usePortal();
	const [activePersona, setActivePersona] = useState<CitizenPersona>('Semua Warga');
	const [activeCategory, setActiveCategory] = useState<ServiceCategory>('Semua Layanan');
	const [activeLifeEvent, setActiveLifeEvent] = useState<LifeEventStage>('Semua Kebutuhan');
	const [serviceQuery, setServiceQuery] = useState('');

	const visibleServices = useMemo(
		() =>
			filterServices(PUBLIC_SERVICES, activePersona, activeLifeEvent, serviceQuery, activeCategory),
		[activePersona, activeCategory, activeLifeEvent, serviceQuery]
	);

	const hasActiveFilters =
		activePersona !== 'Semua Warga' ||
		activeCategory !== 'Semua Layanan' ||
		activeLifeEvent !== 'Semua Kebutuhan' ||
		serviceQuery.trim().length > 0;

	const resetFilters = () => {
		setActivePersona('Semua Warga');
		setActiveCategory('Semua Layanan');
		setActiveLifeEvent('Semua Kebutuhan');
		setServiceQuery('');
	};

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 02 · Layanan Publik"
				breadcrumbLabel="Layanan Publik"
				eyebrow="UU No. 25/2009 · 6 Standar Wajib & Siklus Hidup Warga"
				mutedHeadline="Direktori layanan berbasis kebutuhan warga."
				primaryHeadline="Semua syarat, langkah, waktu, dan biaya tampil jelas tanpa PDF pindai."
				description="Saring layanan menurut peran Anda (Warga, Pelaku Usaha, Pencari Kerja, Pelajar) atau kebutuhan hidup. Setiap kartu memuat kejelasan kewenangan Provinsi vs. Kabupaten/Kota."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] hover:bg-[#FF623D]"
						>
							<span>Laporkan Kendala / Pungli</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/ppid')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] hover:border-white/40"
						>
							<span>Lacak Status Tiket</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			<section
				id="layanan"
				aria-labelledby="layanan-heading"
				className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="space-y-8 border-b border-white/10 px-6 py-12 lg:px-10 lg:py-16">
						<div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
							<div className="max-w-2xl space-y-3">
								<p className="font-mono text-xs text-[#8E8E95]">
									01. Layanan Berbasis Siklus Hidup &amp; Persona · Tanpa Perlu Login
								</p>
								<h2
									id="layanan-heading"
									className="font-display text-[clamp(2rem,3.5vw,3.1rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
								>
									Cari berdasarkan kebutuhan Anda, bukan nama dinas.
								</h2>
							</div>

							<div className="flex w-full flex-col gap-2 sm:w-80 lg:items-end">
								<label htmlFor="service-directory-search" className="sr-only">
									Cari layanan berdasarkan tugas seperti pajak kendaraan, PPDB, NIB, atau RSUD
								</label>
								<div className="flex w-full items-center border border-white/15 bg-[#131316] focus-within:border-[#FF4D24]">
									<RiSearchLine
										className="ml-3 h-4 w-4 shrink-0 text-[#8E8E95]"
										aria-hidden="true"
									/>
									<input
										id="service-directory-search"
										type="search"
										value={serviceQuery}
										onChange={(event) => setServiceQuery(event.target.value)}
										placeholder="Cari: pajak, SMA, RSUD, kerja, NIB..."
										className="h-10 w-full bg-transparent px-2.5 text-xs text-[#F4F4F0] placeholder:text-[#71717A] focus:outline-none"
									/>
									{serviceQuery && (
										<button
											type="button"
											aria-label="Hapus pencarian layanan"
											onClick={() => setServiceQuery('')}
											className="inline-flex h-10 w-9 cursor-pointer items-center justify-center text-[#8E8E95] hover:text-[#F4F4F0]"
										>
											<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
										</button>
									)}
								</div>
								<p
									className="font-mono text-xs text-[#8E8E95] tabular-nums"
									data-testid="service-count"
								>
									Menampilkan {visibleServices.length} dari {PUBLIC_SERVICES.length} layanan
									prioritas
								</p>
							</div>
						</div>

						<div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:grid-cols-12 lg:items-stretch">
							<div className="flex flex-col space-y-2.5 lg:col-span-5">
								<p className="font-mono text-[11px] text-[#8E8E95]">Pilih Profil Anda (Persona):</p>
								<div
									role="group"
									aria-label="Saring layanan berdasarkan profil warga"
									className="flex flex-1 flex-wrap content-start items-center gap-1 border border-white/10 bg-[#131316] p-1"
								>
									{CITIZEN_PERSONAS.map((persona) => {
										const isActive = activePersona === persona;
										return (
											<button
												key={persona}
												type="button"
												aria-pressed={isActive}
												onClick={() => setActivePersona(persona)}
												className={`h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
													isActive
														? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
														: 'text-[#8E8E95] hover:text-[#F4F4F0]'
												}`}
											>
												{persona}
											</button>
										);
									})}
								</div>
							</div>

							<div className="flex flex-col space-y-2.5 lg:col-span-7">
								<p className="font-mono text-[11px] text-[#8E8E95]">
									Pilih Kebutuhan Hidup (Siklus Hidup):
								</p>
								<div
									role="group"
									aria-label="Saring layanan berdasarkan kebutuhan hidup"
									className="flex flex-1 flex-wrap content-start items-center gap-1 border border-white/10 bg-[#131316] p-1"
								>
									{LIFE_EVENT_STAGES.map((stage) => {
										const isActive = activeLifeEvent === stage;
										return (
											<button
												key={stage}
												type="button"
												aria-pressed={isActive}
												onClick={() => setActiveLifeEvent(stage)}
												className={`h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
													isActive
														? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
														: 'text-[#8E8E95] hover:text-[#F4F4F0]'
												}`}
											>
												{stage}
											</button>
										);
									})}
								</div>
							</div>

							<div className="flex flex-col space-y-2.5 lg:col-span-12">
								<p className="font-mono text-[11px] text-[#8E8E95]">Pilih Kategori Layanan:</p>
								<div
									role="group"
									aria-label="Saring layanan berdasarkan kategori layanan"
									className="flex flex-wrap content-start items-center gap-1 border border-white/10 bg-[#131316] p-1"
								>
									{SERVICE_CATEGORIES.map((category) => {
										const isActive = activeCategory === category;
										return (
											<button
												key={category}
												type="button"
												aria-pressed={isActive}
												onClick={() => setActiveCategory(category)}
												className={`h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
													isActive
														? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
														: 'text-[#8E8E95] hover:text-[#F4F4F0]'
												}`}
											>
												{category}
											</button>
										);
									})}
								</div>
							</div>
						</div>
					</div>

					{visibleServices.length > 0 ? (
						<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-y-0">
							{visibleServices.map((service, idx) => (
								<ServiceCard
									key={service.id}
									service={service}
									index={idx}
									totalVisible={visibleServices.length}
									onSelect={(service) => openModal({ kind: 'service', data: service })}
								/>
							))}
						</div>
					) : (
						<div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 px-6 py-12 sm:flex-row sm:items-center lg:px-10">
							<div className="space-y-1">
								<p className="text-sm font-medium text-[#F4F4F0]">
									Tidak ada layanan yang cocok dengan kombinasi filter saat ini.
								</p>
								<p className="text-xs text-[#8E8E95]">
									Atur ulang filter persona, kategori, atau kebutuhan hidup untuk menampilkan
									seluruh layanan.
								</p>
							</div>
							{hasActiveFilters && (
								<button
									type="button"
									onClick={resetFilters}
									className="inline-flex h-10 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] hover:border-[#FF4D24]"
								>
									Tampilkan Semua Layanan
								</button>
							)}
						</div>
					)}

					<div className="grid grid-cols-1 divide-y divide-white/10 bg-[#0E0E11] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
						<div className="space-y-3 p-6 lg:col-span-7 lg:p-10">
							<p className="inline-flex items-center gap-2 font-mono text-xs text-[#FF4D24]">
								<RiShieldCheckLine className="h-4 w-4" aria-hidden="true" />
								<span>{SERVICE_CHARTER_STATEMENT.title}</span>
							</p>
							<p className="text-sm leading-relaxed text-[#D4D4D8]">
								&ldquo;{SERVICE_CHARTER_STATEMENT.pledge}&rdquo;
							</p>
							<p className="font-mono text-xs text-[#8E8E95]">
								Dasar Hukum: {SERVICE_CHARTER_STATEMENT.legalBasis}
							</p>
						</div>
						<div className="flex flex-col justify-center space-y-2.5 p-6 lg:col-span-5 lg:p-10">
							<p className="font-mono text-xs text-[#F4F4F0]">
								Jaminan Privasi &amp; Tanpa Login Awal
							</p>
							<p className="text-xs leading-relaxed text-[#8E8E95]">
								{SERVICE_CHARTER_STATEMENT.browseWithoutLoginNote}
							</p>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
