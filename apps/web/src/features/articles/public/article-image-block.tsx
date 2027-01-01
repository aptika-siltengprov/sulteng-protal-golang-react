import { RiFullscreenLine } from '@remixicon/react';
import { ResilientImage } from '@/components/portal';
import {
	getOrientationLabel,
	resolveAspectRatioClass,
	shouldShowImageText,
	type ArticleImageBlock
} from '../model.blocks';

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
