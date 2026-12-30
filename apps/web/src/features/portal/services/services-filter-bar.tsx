import { RiCloseLine, RiSearchLine } from '@remixicon/react';
import {
	CITIZEN_PERSONAS,
	LIFE_EVENT_STAGES,
	PUBLIC_SERVICES,
	SERVICE_CATEGORIES
} from '../model.data';
import type { CitizenPersona, LifeEventStage, ServiceCategory } from '../model.types';

interface ServicesFilterBarProps {
	activePersona: CitizenPersona;
	activeCategory: ServiceCategory;
	activeLifeEvent: LifeEventStage;
	serviceQuery: string;
	visibleCount: number;
	onPersonaChange: (persona: CitizenPersona) => void;
	onCategoryChange: (category: ServiceCategory) => void;
	onLifeEventChange: (stage: LifeEventStage) => void;
	onQueryChange: (query: string) => void;
}

export function ServicesFilterBar({
	activePersona,
	activeCategory,
	activeLifeEvent,
	serviceQuery,
	visibleCount,
	onPersonaChange,
	onCategoryChange,
	onLifeEventChange,
	onQueryChange
}: ServicesFilterBarProps) {
	return (
		<div className="space-y-8 border-b border-white/10 px-6 py-12 lg:px-10 lg:py-16">
			<div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
				<div className="max-w-2xl space-y-3">
					<p className="text-portal-muted font-mono text-xs">
						01. Layanan Berbasis Siklus Hidup &amp; Persona · Tanpa Perlu Login
					</p>
					<h2
						id="layanan-heading"
						className="font-display text-portal-fg text-[clamp(2rem,3.5vw,3.1rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance]"
					>
						Cari berdasarkan kebutuhan Anda, bukan nama dinas.
					</h2>
				</div>

				<div className="flex w-full flex-col gap-2 sm:w-80 lg:items-end">
					<label htmlFor="service-directory-search" className="sr-only">
						Cari layanan berdasarkan tugas seperti pajak kendaraan, PPDB, NIB, atau RSUD
					</label>
					<div className="bg-portal-elevated focus-within:border-portal-accent flex w-full items-center border border-white/15">
						<RiSearchLine className="text-portal-muted ml-3 h-4 w-4 shrink-0" aria-hidden="true" />
						<input
							id="service-directory-search"
							type="search"
							value={serviceQuery}
							onChange={(event) => onQueryChange(event.target.value)}
							placeholder="Cari: pajak, SMA, RSUD, kerja, NIB..."
							className="text-portal-fg placeholder:text-portal-subtle h-10 w-full bg-transparent px-2.5 text-xs focus:outline-none"
						/>
						{serviceQuery && (
							<button
								type="button"
								aria-label="Hapus pencarian layanan"
								onClick={() => onQueryChange('')}
								className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-9 cursor-pointer items-center justify-center"
							>
								<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						)}
					</div>
					<p
						className="text-portal-muted font-mono text-xs tabular-nums"
						data-testid="service-count"
					>
						Menampilkan {visibleCount} dari {PUBLIC_SERVICES.length} layanan prioritas
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:grid-cols-12 lg:items-stretch">
				<div className="flex flex-col space-y-2.5 lg:col-span-5">
					<p className="text-portal-muted font-mono text-[11px]">Pilih Profil Anda (Persona):</p>
					<div
						role="group"
						aria-label="Saring layanan berdasarkan profil warga"
						className="bg-portal-elevated flex flex-1 flex-wrap content-start items-center gap-1 border border-white/10 p-1"
					>
						{CITIZEN_PERSONAS.map((persona) => {
							const isActive = activePersona === persona;
							return (
								<button
									key={persona}
									type="button"
									aria-pressed={isActive}
									onClick={() => onPersonaChange(persona)}
									className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
										isActive
											? 'bg-portal-accent text-portal-bg font-semibold'
											: 'text-portal-muted hover:text-portal-fg'
									}`}
								>
									{persona}
								</button>
							);
						})}
					</div>
				</div>

				<div className="flex flex-col space-y-2.5 lg:col-span-7">
					<p className="text-portal-muted font-mono text-[11px]">
						Pilih Kebutuhan Hidup (Siklus Hidup):
					</p>
					<div
						role="group"
						aria-label="Saring layanan berdasarkan kebutuhan hidup"
						className="bg-portal-elevated flex flex-1 flex-wrap content-start items-center gap-1 border border-white/10 p-1"
					>
						{LIFE_EVENT_STAGES.map((stage) => {
							const isActive = activeLifeEvent === stage;
							return (
								<button
									key={stage}
									type="button"
									aria-pressed={isActive}
									onClick={() => onLifeEventChange(stage)}
									className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
										isActive
											? 'bg-portal-fg text-portal-bg font-semibold'
											: 'text-portal-muted hover:text-portal-fg'
									}`}
								>
									{stage}
								</button>
							);
						})}
					</div>
				</div>

				<div className="flex flex-col space-y-2.5 lg:col-span-12">
					<p className="text-portal-muted font-mono text-[11px]">Pilih Kategori Layanan:</p>
					<div
						role="group"
						aria-label="Saring layanan berdasarkan kategori layanan"
						className="bg-portal-elevated flex flex-wrap content-start items-center gap-1 border border-white/10 p-1"
					>
						{SERVICE_CATEGORIES.map((category) => {
							const isActive = activeCategory === category;
							return (
								<button
									key={category}
									type="button"
									aria-pressed={isActive}
									onClick={() => onCategoryChange(category)}
									className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
										isActive
											? 'bg-portal-fg text-portal-bg font-semibold'
											: 'text-portal-muted hover:text-portal-fg'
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
	);
}
