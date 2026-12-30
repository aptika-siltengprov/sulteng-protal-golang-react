import { RiArrowRightUpLine } from '@remixicon/react';
import { PUBLIC_SERVICES } from '../model.data';
import type { PortalRoute, PublicServiceItem } from '../model.types';
import { Reveal } from '../reveal';

interface HomePriorityServicesSectionProps {
	onNavigate: (route: PortalRoute) => void;
	onSelectService: (service: PublicServiceItem) => void;
}

export function HomePriorityServicesSection({
	onNavigate,
	onSelectService
}: HomePriorityServicesSectionProps) {
	const priorityServices = PUBLIC_SERVICES.slice(0, 6);

	return (
		<section
			aria-labelledby="home-layanan-heading"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-16">
					<div className="max-w-xl space-y-3">
						<p className="text-portal-muted font-mono text-xs">
							01. Layanan Sehari-hari · Tanpa Perlu Menebak Dinas
						</p>
						<h2
							id="home-layanan-heading"
							className="font-display text-portal-fg text-[clamp(1.85rem,3.3vw,2.85rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							Pajak, sekolah, kesehatan, kerja, izin usaha &amp; transportasi.
						</h2>
					</div>

					<button
						type="button"
						onClick={() => onNavigate('/layanan')}
						className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Buka Semua {PUBLIC_SERVICES.length} Layanan &amp; Filter Persona</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0">
					{priorityServices.map((service, idx) => (
						<Reveal
							key={service.id}
							delayMs={idx * 40}
							className={`flex flex-col justify-between gap-6 border-b border-white/10 p-6 lg:p-8 ${
								idx % 3 !== 2 ? 'lg:border-r' : ''
							} ${idx % 2 === 0 ? 'md:border-r lg:border-r' : ''} ${
								idx < 3 ? 'bg-portal-surface' : 'bg-portal-bg'
							}`}
						>
							<div className="space-y-3">
								<div className="text-portal-muted flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
									<span>
										<span className="text-portal-accent tabular-nums">{service.index}.</span>{' '}
										{service.lifeEvent}
									</span>
									<span className="text-portal-fg-secondary">{service.jurisdiction}</span>
								</div>
								<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
									{service.title}
								</h3>
								<p className="text-portal-muted text-xs leading-relaxed">{service.summary}</p>
								<p className="text-portal-fg-muted font-mono text-[11px] tabular-nums">
									Waktu: {service.sla} · Biaya: {service.fee.split('(')[0]?.trim() ?? ''}
								</p>
							</div>

							<div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
								<p className="text-portal-muted truncate text-xs">{service.agency}</p>
								<button
									type="button"
									onClick={() => onSelectService(service)}
									className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
								>
									<span>6 Standar &amp; Syarat</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
