import { RiFullscreenLine } from '@remixicon/react';
import { ResilientImage } from '@/components/portal';
import {
	resolveImageGridVariant,
	type ArticleImageGridBlock,
	type ArticleMediaImage
} from '../model.blocks';

interface MediaOpenHandler {
	onOpenLightbox: (imageId: string) => void;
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
