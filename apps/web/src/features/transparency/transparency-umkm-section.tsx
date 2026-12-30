import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterUmkmByCategory } from './model';
import { UMKM_CATEGORIES, UMKM_PRODUCTS } from './model.mock';
import type { UmkmCategory, UmkmProduct } from './model';
import { ResilientImage } from '@/components/portal';
import { Reveal } from '@/components/portal';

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
				<div className="bg-portal-elevated aspect-[4/3] w-full overflow-hidden border border-white/10">
					<ResilientImage
						src={product.image!}
						alt={product.imageAlt ?? product.name}
						title={product.name}
						className="h-full w-full"
						imgClassName="reveal-media transition-transform duration-700 ease-out group-hover:scale-[1.02]"
					/>
				</div>

				<div className="space-y-2.5">
					<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
						<span className="text-portal-accent">{product.category}</span>
						<span aria-hidden="true">·</span>
						<span>{product.region}</span>
						<span aria-hidden="true">·</span>
						<span>{product.nibStatus}</span>
					</div>

					<h3 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em] sm:text-2xl">
						{product.name}
					</h3>

					<p className="text-portal-muted text-sm leading-relaxed">{product.description}</p>
				</div>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
				<div className="space-y-0.5">
					<p className="text-portal-fg-secondary text-xs font-medium">{product.producer}</p>
					<p className="text-portal-muted font-mono text-xs tabular-nums">{product.priceRange}</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(product)}
					className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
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
			className={`bg-portal-surface flex flex-col justify-between gap-6 p-6 lg:p-10 ${
				index % 2 === 0 ? 'md:border-r md:border-white/10' : ''
			}`}
		>
			<div className="space-y-3">
				<div className="text-portal-muted flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
					<span>
						<span className="text-portal-accent">{product.code}</span> · {product.category}
					</span>
					<span>{product.region}</span>
				</div>

				<h3 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em] sm:text-2xl">
					{product.name}
				</h3>

				<p className="text-portal-muted text-sm leading-relaxed">{product.description}</p>

				<p className="text-portal-fg-muted font-mono text-xs">{product.nibStatus}</p>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
				<div className="space-y-0.5">
					<p className="text-portal-fg-secondary text-xs font-medium">{product.producer}</p>
					<p className="text-portal-muted font-mono text-xs tabular-nums">{product.priceRange}</p>
				</div>

				<button
					type="button"
					onClick={() => onSelect(product)}
					className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<span>Detail {product.code}</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

interface TransparencyUmkmSectionProps {
	onSelectProduct: (product: UmkmProduct) => void;
}

export function TransparencyUmkmSection({ onSelectProduct }: TransparencyUmkmSectionProps) {
	const [activeUmkmCategory, setActiveUmkmCategory] = useState<UmkmCategory>('Semua Produk');

	const visibleProducts = useMemo(
		() => filterUmkmByCategory(UMKM_PRODUCTS, activeUmkmCategory, 'Semua Produk'),
		[activeUmkmCategory]
	);

	const featuredProducts = visibleProducts.filter((product) => Boolean(product.image));
	const directoryProducts = visibleProducts.filter((product) => !product.image);

	return (
		<section
			id="umkm"
			aria-labelledby="umkm-heading"
			className="bg-portal-bg scroll-mt-16 border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-20">
					<div className="max-w-xl space-y-4">
						<p className="text-portal-muted font-mono text-xs">
							02. Etalase Ekonomi Daerah · Diskop &amp; UKM
						</p>
						<h2
							id="umkm-heading"
							className="font-display text-portal-fg text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							Produk unggulan koperasi &amp; UMKM terkurasi.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
						<div
							role="group"
							aria-label="Saring katalog produk UMKM"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1"
						>
							{UMKM_CATEGORIES.map((category) => {
								const isActive = activeUmkmCategory === category;
								return (
									<button
										key={category}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveUmkmCategory(category)}
										className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
											isActive
												? 'bg-portal-fg text-portal-bg'
												: 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										{category}
									</button>
								);
							})}
						</div>
						<p className="text-portal-muted font-mono text-xs tabular-nums">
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
									onSelect={onSelectProduct}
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
									onSelect={onSelectProduct}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
