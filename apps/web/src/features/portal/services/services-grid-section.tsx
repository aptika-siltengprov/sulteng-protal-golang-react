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
				service.featured ? 'bg-portal-surface' : 'bg-portal-bg'
			}`}
		>
			<div className="space-y-4">
				<div className="text-portal-muted flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
					<span>
						<span className="text-portal-accent tabular-nums">{service.index}.</span>{' '}
						{service.lifeEvent} · {service.jurisdiction}
					</span>
					<span className="text-portal-fg-secondary tabular-nums">{service.sla}</span>
				</div>

				<h3 className="font-display text-portal-fg text-2xl leading-snug font-bold tracking-[-0.025em]">
					{service.title}
				</h3>

				<p className="text-portal-muted max-w-xl text-sm leading-relaxed">{service.summary}</p>

				<dl className="grid grid-cols-1 gap-3 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
					<div>
						<dt className="text-portal-muted font-mono text-[11px]">Biaya / Tarif</dt>
						<dd className="text-portal-fg mt-1 font-medium">{service.fee}</dd>
					</div>
					<div>
						<dt className="text-portal-muted font-mono text-[11px]">Produk Layanan</dt>
						<dd className="text-portal-fg-secondary mt-1">{service.serviceProduct}</dd>
					</div>
					<div>
						<dt className="text-portal-muted font-mono text-[11px]">Kewenangan</dt>
						<dd className="text-portal-fg-muted mt-1">{service.jurisdictionNote}</dd>
					</div>
				</dl>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="space-y-0.5 text-xs">
					<p className="text-portal-fg-secondary font-medium">{service.agency}</p>
					<p className="text-portal-muted font-mono text-[11px] tabular-nums">
						{service.requirements.length} syarat dokumen · {service.procedures.length} langkah
						prosedur · HTML Terbuka
					</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(service)}
					className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg focus-visible:outline-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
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
						<p className="text-portal-fg text-sm font-medium">
							Tidak ada layanan yang cocok dengan kombinasi filter saat ini.
						</p>
						<p className="text-portal-muted text-xs">
							Atur ulang filter persona, kategori, atau kebutuhan hidup untuk menampilkan seluruh
							layanan.
						</p>
					</div>
					{hasActiveFilters && (
						<button
							type="button"
							onClick={onResetFilters}
							className="text-portal-fg hover:border-portal-accent inline-flex h-10 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold"
						>
							Tampilkan Semua Layanan
						</button>
					)}
				</div>
			)}

			<div className="bg-portal-surface grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
				<div className="space-y-3 p-6 lg:col-span-7 lg:p-10">
					<p className="text-portal-accent inline-flex items-center gap-2 font-mono text-xs">
						<RiShieldCheckLine className="h-4 w-4" aria-hidden="true" />
						<span>{SERVICE_CHARTER_STATEMENT.title}</span>
					</p>
					<p className="text-portal-fg-secondary text-sm leading-relaxed">
						&ldquo;{SERVICE_CHARTER_STATEMENT.pledge}&rdquo;
					</p>
					<p className="text-portal-muted font-mono text-xs">
						Dasar Hukum: {SERVICE_CHARTER_STATEMENT.legalBasis}
					</p>
				</div>
				<div className="flex flex-col justify-center space-y-2.5 p-6 lg:col-span-5 lg:p-10">
					<p className="text-portal-fg font-mono text-xs">Jaminan Privasi &amp; Tanpa Login Awal</p>
					<p className="text-portal-muted text-xs leading-relaxed">
						{SERVICE_CHARTER_STATEMENT.browseWithoutLoginNote}
					</p>
				</div>
			</div>
		</>
	);
}
