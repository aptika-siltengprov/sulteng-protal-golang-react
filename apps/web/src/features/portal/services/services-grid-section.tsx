import { RiArrowRightUpLine, RiShieldCheckLine } from '@remixicon/react';
import { SERVICE_CHARTER_STATEMENT } from '../model.civic-data';
import type { PublicServiceItem } from '../model.types';
import { Reveal } from '../reveal';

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

interface ServicesGridSectionProps {
	services: PublicServiceItem[];
	hasActiveFilters: boolean;
	onResetFilters: () => void;
	onSelectService: (service: PublicServiceItem) => void;
}

export function ServicesGridSection({
	services,
	hasActiveFilters,
	onResetFilters,
	onSelectService
}: ServicesGridSectionProps) {
	return (
		<>
			{services.length > 0 ? (
				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-y-0">
					{services.map((service, idx) => (
						<ServiceCard
							key={service.id}
							service={service}
							index={idx}
							totalVisible={services.length}
							onSelect={onSelectService}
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
							Atur ulang filter persona, kategori, atau kebutuhan hidup untuk menampilkan seluruh
							layanan.
						</p>
					</div>
					{hasActiveFilters && (
						<button
							type="button"
							onClick={onResetFilters}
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
					<p className="font-mono text-xs text-[#F4F4F0]">Jaminan Privasi &amp; Tanpa Login Awal</p>
					<p className="text-xs leading-relaxed text-[#8E8E95]">
						{SERVICE_CHARTER_STATEMENT.browseWithoutLoginNote}
					</p>
				</div>
			</div>
		</>
	);
}
