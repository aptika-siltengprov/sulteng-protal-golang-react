import { RiArrowLeftSLine, RiArrowRightSLine, RiFullscreenLine } from '@remixicon/react';
import { useState } from 'react';
import { ResilientImage } from '@/components/portal';
import {
	getOrientationLabel,
	stepCarouselIndex,
	type ArticleImageCarouselBlock
} from '../model.blocks';

interface MediaOpenHandler {
	onOpenLightbox: (imageId: string) => void;
}

export function ImageCarouselBlockView({
	block,
	onOpenLightbox
}: { block: ArticleImageCarouselBlock } & MediaOpenHandler) {
	const [activeIndex, setActiveIndex] = useState(0);
	const slides = block.slides;
	const activeSlide = slides[activeIndex] ?? slides[0];

	if (!activeSlide) return null;

	const isPortrait = activeSlide.orientation === 'portrait';
	const activeTitle = activeSlide.title ?? activeSlide.alt;

	const handleStep = (delta: number) => {
		setActiveIndex((prev) => stepCarouselIndex(prev, delta, slides.length));
	};

	return (
		<section
			id={block.id}
			data-block-type="image-carousel"
			aria-roledescription="carousel"
			aria-label={block.title ?? 'Karusel dokumentasi foto'}
			className="bg-portal-surface scroll-mt-24 border border-white/10"
		>
			<div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
				<div className="space-y-1">
					<p className="text-portal-accent font-mono text-xs tabular-nums">
						Karusel Foto · Slide {String(activeIndex + 1).padStart(2, '0')} /{' '}
						{String(slides.length).padStart(2, '0')} ·{' '}
						{getOrientationLabel(activeSlide.orientation)}
					</p>
					{block.title && (
						<h3 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							{block.title}
						</h3>
					)}
				</div>

				<div className="flex items-center gap-1.5">
					<button
						type="button"
						aria-label="Slide sebelumnya"
						onClick={() => handleStep(-1)}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 transition-colors"
					>
						<RiArrowLeftSLine className="h-4 w-4" aria-hidden="true" />
					</button>
					<button
						type="button"
						aria-label="Slide berikutnya"
						onClick={() => handleStep(1)}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 transition-colors"
					>
						<RiArrowRightSLine className="h-4 w-4" aria-hidden="true" />
					</button>
					<button
						type="button"
						aria-label={`Perbesar slide: ${activeTitle}`}
						onClick={() => onOpenLightbox(activeSlide.id)}
						className="bg-portal-bg text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors"
					>
						<RiFullscreenLine className="h-3.5 w-3.5" aria-hidden="true" />
						<span className="hidden sm:inline">Perbesar</span>
					</button>
				</div>
			</div>

			<div
				data-testid={`carousel-stage-${block.id}`}
				data-slide-orientation={activeSlide.orientation}
				className="bg-portal-bg-deep relative border-b border-white/10"
			>
				{isPortrait ? (
					<div className="flex min-h-[360px] w-full items-center justify-center px-4 py-6 sm:min-h-[440px]">
						<button
							type="button"
							onClick={() => onOpenLightbox(activeSlide.id)}
							aria-label={`Perbesar foto potret: ${activeTitle}`}
							className="group bg-portal-elevated relative aspect-[3/4] h-[340px] w-auto cursor-pointer overflow-hidden border border-white/15 sm:h-[420px]"
						>
							<ResilientImage
								key={activeSlide.id}
								src={activeSlide.src}
								alt={activeSlide.alt}
								title={activeTitle}
								className="h-full w-full"
								imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
							/>
						</button>
					</div>
				) : (
					<button
						type="button"
						onClick={() => onOpenLightbox(activeSlide.id)}
						aria-label={`Perbesar foto lanskap: ${activeTitle}`}
						className="group bg-portal-elevated relative block aspect-[16/9] w-full cursor-pointer overflow-hidden"
					>
						<ResilientImage
							key={activeSlide.id}
							src={activeSlide.src}
							alt={activeSlide.alt}
							title={activeTitle}
							className="h-full w-full"
							imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
						/>
					</button>
				)}
			</div>

			{(activeSlide.title || activeSlide.caption || activeSlide.credit) && (
				<div className="space-y-1 border-b border-white/10 px-5 py-4 sm:px-6">
					<p className="text-portal-muted font-mono text-xs">
						<span className="text-portal-fg">{activeTitle}</span>
						{activeSlide.figureLabel ? ` · ${activeSlide.figureLabel}` : ''}
						{activeSlide.credit ? ` · ${activeSlide.credit}` : ''}
					</p>
					{activeSlide.caption && (
						<p className="text-portal-fg-secondary text-xs leading-relaxed sm:text-sm">
							{activeSlide.caption}
						</p>
					)}
				</div>
			)}

			<div
				role="tablist"
				aria-label="Pilih slide karusel"
				className="flex items-center gap-2.5 overflow-x-auto px-5 py-3.5 sm:px-6"
			>
				{slides.map((slide, idx) => {
					const isSelected = idx === activeIndex;
					const thumbIsPortrait = slide.orientation === 'portrait';
					const slideTitle = slide.title ?? slide.alt;
					return (
						<button
							key={slide.id}
							type="button"
							role="tab"
							aria-selected={isSelected}
							aria-label={`Slide ${idx + 1}: ${slideTitle} (${getOrientationLabel(slide.orientation)})`}
							onClick={() => setActiveIndex(idx)}
							className={`group bg-portal-bg-deep relative flex h-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden border transition-colors ${
								thumbIsPortrait ? 'w-11' : 'w-24'
							} ${
								isSelected
									? 'border-portal-accent ring-portal-accent ring-1'
									: 'border-white/15 opacity-65 hover:border-white/40 hover:opacity-100'
							}`}
						>
							<ResilientImage
								src={slide.src}
								alt={slide.alt}
								title={slideTitle}
								className="h-full w-full"
							/>
							<span className="sr-only">{slideTitle}</span>
						</button>
					);
				})}
			</div>
		</section>
	);
}
