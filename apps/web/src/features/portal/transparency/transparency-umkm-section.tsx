import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterByCategory } from '../model';
import { UMKM_CATEGORIES, UMKM_PRODUCTS } from '../model.data';
import type { UmkmCategory, UmkmProduct } from '../model.types';
import { ResilientImage } from '../resilient-image';
import { Reveal } from '../reveal';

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

interface TransparencyUmkmSectionProps {
	onSelectProduct: (product: UmkmProduct) => void;
}

export function TransparencyUmkmSection({ onSelectProduct }: TransparencyUmkmSectionProps) {
	const [activeUmkmCategory, setActiveUmkmCategory] = useState<UmkmCategory>('Semua Produk');

	const visibleProducts = useMemo(
		() => filterByCategory(UMKM_PRODUCTS, activeUmkmCategory, 'Semua Produk'),
		[activeUmkmCategory]
	);

	const featuredProducts = visibleProducts.filter((product) => Boolean(product.image));
	const directoryProducts = visibleProducts.filter((product) => !product.image);

	return (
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
