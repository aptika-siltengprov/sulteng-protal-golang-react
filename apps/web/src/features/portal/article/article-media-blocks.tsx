import { RiArrowLeftSLine, RiArrowRightSLine, RiFullscreenLine } from '@remixicon/react';
import { useState } from 'react';
import {
	getOrientationLabel,
	resolveAspectRatioClass,
	resolveImageGridVariant,
	shouldShowImageText,
	stepCarouselIndex,
	type ArticleImageBlock,
	type ArticleImageCarouselBlock,
	type ArticleImageGridBlock,
	type ArticleMediaImage
} from '../model.article-blocks';
import { ResilientImage } from '../resilient-image';

interface MediaOpenHandler {
	onOpenLightbox: (imageId: string) => void;
}

export function ImageBlockView({
	block,
	onOpenLightbox
}: { block: ArticleImageBlock } & MediaOpenHandler) {
	const { image, layout } = block;
	const isPortrait = image.orientation === 'portrait';
	const showText = shouldShowImageText(block);
	const ratioClass = resolveAspectRatioClass(image.orientation, image.aspectRatio);
	const accessibleTitle = image.title ?? image.alt;

	if (!showText) {
		return (
			<figure
				id={block.id}
				data-block-type="image"
				data-image-mode="pure"
				data-orientation={image.orientation}
				className="scroll-mt-24"
			>
				<button
					type="button"
					onClick={() => onOpenLightbox(image.id)}
					aria-label={`Perbesar gambar: ${accessibleTitle}`}
					className={`group bg-portal-elevated focus-visible:outline-portal-accent relative block cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 ${
						isPortrait ? `mx-auto w-full max-w-[440px] ${ratioClass}` : `w-full ${ratioClass}`
					}`}
				>
					<ResilientImage
						src={image.src}
						alt={image.alt}
						title={accessibleTitle}
						className="h-full w-full"
						imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
					/>
					<span
						aria-hidden="true"
						className="bg-portal-bg/80 text-portal-fg pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center border border-white/25 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
					>
						<RiFullscreenLine className="h-4 w-4" />
					</span>
				</button>
			</figure>
		);
	}

	if (isPortrait || layout === 'split-portrait') {
		return (
			<figure
				id={block.id}
				data-block-type="image"
				data-image-mode="captioned"
				data-orientation={image.orientation}
				className="bg-portal-surface scroll-mt-24 border border-white/10"
			>
				<div className="grid grid-cols-1 items-stretch md:grid-cols-12">
					<div className="bg-portal-bg border-b border-white/10 p-4 sm:p-6 md:col-span-6 md:border-r md:border-b-0 lg:col-span-5">
						<button
							type="button"
							onClick={() => onOpenLightbox(image.id)}
							aria-label={`Perbesar foto potret: ${accessibleTitle}`}
							className="group bg-portal-elevated focus-visible:outline-portal-accent relative mx-auto block aspect-[3/4] w-full max-w-[340px] cursor-pointer overflow-hidden border border-white/15 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
						>
							<ResilientImage
								src={image.src}
								alt={image.alt}
								title={accessibleTitle}
								className="h-full w-full"
								imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
							/>
							<span
								aria-hidden="true"
								className="bg-portal-bg/85 text-portal-fg group-hover:border-portal-accent group-hover:text-portal-accent absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center border border-white/25 backdrop-blur-sm transition-colors"
							>
								<RiFullscreenLine className="h-4 w-4" />
							</span>
						</button>
					</div>

					<figcaption className="flex flex-col justify-between gap-5 p-6 md:col-span-6 lg:col-span-7 lg:p-8">
						<div className="space-y-3">
							<p className="text-portal-muted font-mono text-xs">
								<span className="text-portal-accent">
									{image.figureLabel ?? `Foto · ${getOrientationLabel(image.orientation)}`}
								</span>
								{image.credit ? ` · ${image.credit}` : ''}
							</p>
							{image.title && (
								<h3 className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em]">
									{image.title}
								</h3>
							)}
							{image.caption && (
								<p className="text-portal-fg-secondary text-sm leading-relaxed">{image.caption}</p>
							)}
						</div>

						<div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
							<span className="text-portal-muted font-mono text-[11px]">
								Orientasi: {getOrientationLabel(image.orientation)} ({image.aspectRatio ?? '3/4'})
							</span>
							<button
								type="button"
								onClick={() => onOpenLightbox(image.id)}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
							>
								<RiFullscreenLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Perbesar Foto</span>
							</button>
						</div>
					</figcaption>
				</div>
			</figure>
		);
	}

	return (
		<figure
			id={block.id}
			data-block-type="image"
			data-image-mode="captioned"
			data-orientation={image.orientation}
			className="bg-portal-surface scroll-mt-24 border border-white/10"
		>
			<button
				type="button"
				onClick={() => onOpenLightbox(image.id)}
				aria-label={`Perbesar foto: ${accessibleTitle}`}
				className={`group bg-portal-elevated focus-visible:outline-portal-accent relative block w-full cursor-pointer overflow-hidden border-b border-white/10 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${ratioClass}`}
			>
				<ResilientImage
					src={image.src}
					alt={image.alt}
					title={accessibleTitle}
					className="h-full w-full"
					imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
				/>
				<span
					aria-hidden="true"
					className="bg-portal-bg/85 text-portal-fg group-hover:border-portal-accent group-hover:text-portal-accent absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center border border-white/25 backdrop-blur-sm transition-colors"
				>
					<RiFullscreenLine className="h-4 w-4" />
				</span>
			</button>

			<figcaption className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-end sm:px-6">
				<div className="space-y-1">
					{(image.figureLabel || image.credit) && (
						<p className="text-portal-muted font-mono text-xs">
							{image.figureLabel && <span className="text-portal-accent">{image.figureLabel}</span>}
							{image.figureLabel && image.credit ? ' · ' : ''}
							{image.credit ?? ''}
						</p>
					)}
					{image.caption && (
						<p className="text-portal-fg-secondary max-w-2xl text-xs leading-relaxed sm:text-sm">
							{image.caption}
						</p>
					)}
				</div>

				<button
					type="button"
					onClick={() => onOpenLightbox(image.id)}
					className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-fit shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors"
				>
					<RiFullscreenLine className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Resolusi Penuh</span>
				</button>
			</figcaption>
		</figure>
	);
}

interface GalleryTileProps {
	item: ArticleMediaImage;
	className: string;
	onOpenLightbox: (imageId: string) => void;
	overflowCount?: number;
}

function GalleryPhotoTile({ item, className, onOpenLightbox, overflowCount }: GalleryTileProps) {
	const label = item.title ?? item.alt;
	return (
		<button
			type="button"
			onClick={() => onOpenLightbox(item.id)}
			aria-label={`Buka foto galeri: ${label}`}
			className={`group bg-portal-elevated focus-visible:outline-portal-accent relative block cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
		>
			<ResilientImage
				src={item.src}
				alt={item.alt}
				title={label}
				className="h-full w-full"
				imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
			/>
			<div
				aria-hidden="true"
				className="bg-portal-bg/0 group-hover:bg-portal-bg/20 pointer-events-none absolute inset-0 transition-colors duration-200"
			/>
			{overflowCount && overflowCount > 0 ? (
				<div className="bg-portal-bg/70 absolute inset-0 flex items-center justify-center backdrop-blur-[2px]">
					<span className="font-display text-portal-fg text-2xl font-bold tabular-nums">
						+{overflowCount}
					</span>
				</div>
			) : (
				<span
					aria-hidden="true"
					className="bg-portal-bg/80 text-portal-fg pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center border border-white/25 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
				>
					<RiFullscreenLine className="h-3.5 w-3.5" />
				</span>
			)}
		</button>
	);
}

export function ImageGridBlockView({
	block,
	onOpenLightbox
}: { block: ArticleImageGridBlock } & MediaOpenHandler) {
	const variant = resolveImageGridVariant(block.layout, block.items.length);
	const items = block.items;

	if (items.length === 0) return null;

	const renderGridCells = () => {
		if (variant === 'grid-2') {
			return (
				<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
					{items.slice(0, 2).map((item) => (
						<GalleryPhotoTile
							key={item.id}
							item={item}
							className="aspect-[16/10] w-full"
							onOpenLightbox={onOpenLightbox}
						/>
					))}
				</div>
			);
		}

		if (variant === 'grid-3') {
			const display = items.slice(0, 3);
			return (
				<div className="grid grid-cols-2 gap-2 sm:h-[440px] sm:grid-cols-12 sm:grid-rows-2">
					{display[0] && (
						<GalleryPhotoTile
							item={display[0]}
							className="col-span-2 aspect-[16/10] w-full sm:col-span-7 sm:row-span-2 sm:aspect-auto sm:h-full"
							onOpenLightbox={onOpenLightbox}
						/>
					)}
					{display[1] && (
						<GalleryPhotoTile
							item={display[1]}
							className="col-span-1 aspect-[4/3] w-full sm:col-span-5 sm:aspect-auto sm:h-full"
							onOpenLightbox={onOpenLightbox}
						/>
					)}
					{display[2] && (
						<GalleryPhotoTile
							item={display[2]}
							className="col-span-1 aspect-[4/3] w-full sm:col-span-5 sm:aspect-auto sm:h-full"
							onOpenLightbox={onOpenLightbox}
							overflowCount={items.length > 3 ? items.length - 3 : undefined}
						/>
					)}
				</div>
			);
		}

		if (variant === 'grid-4') {
			const display = items.slice(0, 4);
			return (
				<div className="grid grid-cols-2 gap-2">
					{display.map((item, idx) => (
						<GalleryPhotoTile
							key={item.id}
							item={item}
							className="aspect-[16/10] w-full"
							onOpenLightbox={onOpenLightbox}
							overflowCount={idx === 3 && items.length > 4 ? items.length - 4 : undefined}
						/>
					))}
				</div>
			);
		}

		if (variant === 'grid-5') {
			const display = items.slice(0, 5);
			return (
				<div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
					{display.map((item, idx) => {
						const isTopRow = idx < 2;
						const spanClass = isTopRow
							? 'col-span-1 aspect-[16/10] sm:col-span-3'
							: idx === 4
								? 'col-span-2 aspect-[16/9] sm:col-span-2 sm:aspect-[4/3]'
								: 'col-span-1 aspect-[4/3] sm:col-span-2';
						return (
							<GalleryPhotoTile
								key={item.id}
								item={item}
								className={`w-full ${spanClass}`}
								onOpenLightbox={onOpenLightbox}
								overflowCount={idx === 4 && items.length > 5 ? items.length - 5 : undefined}
							/>
						);
					})}
				</div>
			);
		}

		const display = items.slice(0, 6);
		return (
			<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
				{display.map((item, idx) => (
					<GalleryPhotoTile
						key={item.id}
						item={item}
						className="aspect-[4/3] w-full"
						onOpenLightbox={onOpenLightbox}
						overflowCount={idx === 5 && items.length > 6 ? items.length - 6 : undefined}
					/>
				))}
			</div>
		);
	};

	return (
		<figure
			id={block.id}
			data-block-type="image-grid"
			data-grid-variant={variant}
			aria-label={block.title ?? block.caption ?? `Galeri ${items.length} foto`}
			className="scroll-mt-24 space-y-3"
		>
			{(block.title || block.subtitle) && (
				<div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
					{block.title && (
						<h3 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							{block.title}
						</h3>
					)}
					{block.subtitle && <p className="text-portal-muted text-xs">{block.subtitle}</p>}
				</div>
			)}

			{renderGridCells()}

			{block.caption && (
				<figcaption className="text-portal-muted text-xs leading-relaxed">
					{block.caption}
				</figcaption>
			)}
		</figure>
	);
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
