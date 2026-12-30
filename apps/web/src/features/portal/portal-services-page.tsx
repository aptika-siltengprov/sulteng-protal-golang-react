import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterServices } from './model';
import { PUBLIC_SERVICES } from './model.data';
import type { CitizenPersona, LifeEventStage, ServiceCategory } from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { ServicesFilterBar } from './services/services-filter-bar';
import { ServicesGridSection } from './services/services-grid-section';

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
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap"
						>
							<span>Laporkan Kendala / Pungli</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/ppid')}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap hover:border-white/40"
						>
							<span>Lacak Status Tiket</span>
							<RiArrowRightUpLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			<section
				id="layanan"
				aria-labelledby="layanan-heading"
				className="bg-portal-bg scroll-mt-16 border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px]">
					<ServicesFilterBar
						activePersona={activePersona}
						activeCategory={activeCategory}
						activeLifeEvent={activeLifeEvent}
						serviceQuery={serviceQuery}
						visibleCount={visibleServices.length}
						onPersonaChange={setActivePersona}
						onCategoryChange={setActiveCategory}
						onLifeEventChange={setActiveLifeEvent}
						onQueryChange={setServiceQuery}
					/>
					<ServicesGridSection
						services={visibleServices}
						hasActiveFilters={hasActiveFilters}
						onResetFilters={resetFilters}
						onSelectService={(service) => openModal({ kind: 'service', data: service })}
					/>
				</div>
			</section>
		</>
	);
}
