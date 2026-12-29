import { RiSearchLine } from '@remixicon/react';
import { filterBlockCatalog } from '../model.page-blocks';
import {
	PAGE_BLOCK_CATEGORIES,
	type PageBlockCatalogEntry,
	type PageBlockCategory
} from '../model.page-blocks-data';

interface ShowcaseFilterBarProps {
	activeCategory: PageBlockCategory;
	query: string;
	visibleMeta: PageBlockCatalogEntry[];
	onCategoryChange: (category: PageBlockCategory) => void;
	onQueryChange: (query: string) => void;
}

export function ShowcaseFilterBar({
	activeCategory,
	query,
	visibleMeta,
	onCategoryChange,
	onQueryChange
}: ShowcaseFilterBarProps) {
	return (
		<section aria-label="Filter dan indeks blok" className="border-b border-white/10 bg-[#0E0E11]">
			<div className="mx-auto max-w-[1440px] px-6 py-5 lg:px-10">
				<div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
					<div
						role="tablist"
						aria-label="Filter kategori blok"
						className="flex flex-wrap items-center gap-1.5"
					>
						{PAGE_BLOCK_CATEGORIES.map((category) => {
							const isActive = activeCategory === category;
							const count = filterBlockCatalog(category).length;
							return (
								<button
									key={category}
									type="button"
									role="tab"
									aria-selected={isActive}
									onClick={() => onCategoryChange(category)}
									className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 border px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
										isActive
											? 'border-[#FF4D24] bg-[#FF4D24] font-semibold text-[#0B0B0C]'
											: 'border-white/10 bg-[#0B0B0C] text-[#A1A1AA] hover:border-white/30 hover:text-[#F4F4F0]'
									}`}
								>
									<span>{category}</span>
									<span
										className={`font-mono text-[11px] tabular-nums ${
											isActive ? 'text-[#0B0B0C]/80' : 'text-[#71717A]'
										}`}
									>
										{count}
									</span>
								</button>
							);
						})}
					</div>

					<div className="relative w-full lg:w-72">
						<RiSearchLine
							className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8E8E95]"
							aria-hidden="true"
						/>
						<label htmlFor="block-catalog-search" className="sr-only">
							Cari nama atau jenis blok
						</label>
						<input
							id="block-catalog-search"
							type="search"
							value={query}
							onChange={(e) => onQueryChange(e.target.value)}
							placeholder="Cari blok (mis. tabel, galeri, FAQ)..."
							className="h-9 w-full border border-white/15 bg-[#0B0B0C] pr-3 pl-10 text-xs text-[#F4F4F0] placeholder:text-[#71717A] focus:border-[#FF4D24] focus:outline-none"
						/>
					</div>
				</div>

				{visibleMeta.length > 0 && (
					<div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto border-t border-white/10 pt-4">
						<span className="shrink-0 font-mono text-[11px] whitespace-nowrap text-[#71717A]">
							Lompat ke blok:
						</span>
						{visibleMeta.map((meta) => (
							<a
								key={meta.type}
								href={`#catalog-${meta.type}`}
								className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-white/10 bg-[#0B0B0C] px-2.5 font-mono text-[11px] whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#F4F4F0]"
							>
								<span className="text-[#FF4D24] tabular-nums">{meta.index}</span>
								<span>{meta.name}</span>
							</a>
						))}
					</div>
				)}
			</div>
		</section>
	);
}
