import { RiAddLine } from '@remixicon/react';
import { AssetUploadInput, FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { createMediaImage } from '../model';
import type {
	ArticleImageBlock,
	ArticleImageCarouselBlock,
	ArticleImageGridBlock,
	ArticleMediaImage,
	ImageAspectRatio,
	ImageGridLayout,
	MediaOrientation
} from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';
import { MediaImageItemCard, ORIENTATION_OPTIONS } from './media-image-item-card';

const ASPECT_RATIO_OPTIONS: Array<{ value: ImageAspectRatio; label: string }> = [
	{ value: '16/9', label: '16:9' },
	{ value: '4/3', label: '4:3' },
	{ value: '3/2', label: '3:2' },
	{ value: '3/4', label: '3:4' },
	{ value: '4/5', label: '4:5' },
	{ value: '9/16', label: '9:16' },
	{ value: '1/1', label: '1:1' }
];

const IMAGE_LAYOUT_OPTIONS: Array<{
	value: 'standard' | 'wide' | 'split-portrait';
	label: string;
}> = [
	{ value: 'standard', label: 'Standard' },
	{ value: 'wide', label: 'Wide' },
	{ value: 'split-portrait', label: 'Split portrait' }
];

const GRID_LAYOUT_OPTIONS: Array<{ value: ImageGridLayout; label: string }> = [
	{ value: 'auto', label: 'Auto' },
	{ value: 'grid-2', label: '2 columns' },
	{ value: 'grid-3', label: '3 photos' },
	{ value: 'grid-4', label: '4 photos' },
	{ value: 'grid-5', label: '5 photos' },
	{ value: 'grid-6', label: '6 photos' }
];

export function ImageBlockEditor({
	block,
	disabled,
	errors,
	client,
	onSessionExpired,
	onChange
}: {
	block: ArticleImageBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: ArticleImageBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const { image } = block;
	const updateImage = (patch: Partial<ArticleMediaImage>) => {
		onChange({ ...block, image: { ...image, ...patch } });
	};

	return (
		<div className="space-y-4">
			<AssetUploadInput
				id={`${prefix}-src`}
				label="Image URL"
				uploadLabel="Upload image"
				kind="image"
				value={image.src}
				onValueChange={(value) => updateImage({ src: value })}
				placeholder="https://example.go.id/images/photo.jpg"
				disabled={disabled}
				error={errors.src}
				client={client}
				onSessionExpired={onSessionExpired}
			/>

			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					id={`${prefix}-alt`}
					label="Image alt text"
					value={image.alt}
					onValueChange={(value) => updateImage({ alt: value })}
					placeholder="Describe the image for accessibility"
					disabled={disabled}
					error={errors.alt}
				/>
				<FormField
					id={`${prefix}-title`}
					label="Image title"
					value={image.title ?? ''}
					onValueChange={(value) => updateImage({ title: value })}
					placeholder="Optional title"
					disabled={disabled}
				/>
			</div>

			<div className="grid gap-4 sm:grid-cols-3">
				<FormField<MediaOrientation>
					id={`${prefix}-orientation`}
					label="Orientation"
					type="select"
					options={ORIENTATION_OPTIONS}
					value={image.orientation}
					onValueChange={(value: MediaOrientation) => updateImage({ orientation: value })}
					disabled={disabled}
				/>
				<FormField<ImageAspectRatio | ''>
					id={`${prefix}-aspect-ratio`}
					label="Aspect ratio"
					type="select"
					clearable
					placeholder="Auto"
					options={ASPECT_RATIO_OPTIONS}
					value={image.aspectRatio ?? ''}
					onValueChange={(value) =>
						updateImage({ aspectRatio: value ? (value as ImageAspectRatio) : undefined })
					}
					disabled={disabled}
				/>
				<FormField<'standard' | 'wide' | 'split-portrait'>
					id={`${prefix}-layout`}
					label="Layout"
					type="select"
					options={IMAGE_LAYOUT_OPTIONS}
					value={block.layout ?? 'standard'}
					onValueChange={(value: 'standard' | 'wide' | 'split-portrait') =>
						onChange({ ...block, layout: value })
					}
					disabled={disabled}
				/>
			</div>

			<div className="grid gap-4 sm:grid-cols-3">
				<FormField
					id={`${prefix}-figure-label`}
					label="Figure label"
					value={image.figureLabel ?? ''}
					onValueChange={(value) => updateImage({ figureLabel: value })}
					placeholder="e.g. Gambar 1"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-caption`}
					label="Image caption"
					value={image.caption ?? ''}
					onValueChange={(value) => updateImage({ caption: value })}
					placeholder="Caption displayed beneath image"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-credit`}
					label="Image credit"
					value={image.credit ?? ''}
					onValueChange={(value) => updateImage({ credit: value })}
					placeholder="e.g. Humas Pemprov"
					disabled={disabled}
				/>
			</div>

			<FormField
				id={`${prefix}-hide-text`}
				label="Hide text overlay/caption"
				type="switch"
				checked={Boolean(block.hideText)}
				onCheckedChange={(checked) => onChange({ ...block, hideText: checked })}
				disabled={disabled}
			/>
		</div>
	);
}

export function ImageGridBlockEditor({
	block,
	disabled,
	errors,
	client,
	onSessionExpired,
	onChange
}: {
	block: ArticleImageGridBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: ArticleImageGridBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const items = block.items.length > 0 ? block.items : [createMediaImage('grid-img')];

	const updateItem = (index: number, patch: Partial<ArticleMediaImage>) => {
		const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item));
		onChange({ ...block, items: next });
	};

	const removeItem = (index: number) => {
		const next = items.filter((_, i) => i !== index);
		onChange({ ...block, items: next.length > 0 ? next : [createMediaImage('grid-img')] });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px]">
				<FormField
					id={`${prefix}-title`}
					label="Grid title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="Optional gallery heading"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="Grid subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
				<FormField<ImageGridLayout>
					id={`${prefix}-layout`}
					label="Grid layout"
					type="select"
					options={GRID_LAYOUT_OPTIONS}
					value={block.layout ?? 'auto'}
					onValueChange={(value: ImageGridLayout) => onChange({ ...block, layout: value })}
					disabled={disabled}
				/>
			</div>

			<FormField
				id={`${prefix}-caption`}
				label="Grid caption"
				value={block.caption ?? ''}
				onValueChange={(value) => onChange({ ...block, caption: value })}
				placeholder="Optional caption below the gallery"
				disabled={disabled}
				error={errors.items}
			/>

			<div className="space-y-3">
				{items.map((item, index) => (
					<MediaImageItemCard
						key={item.id}
						idPrefix={`${prefix}-item`}
						itemLabel="Grid image"
						index={index}
						item={item}
						canRemove={items.length > 1}
						disabled={disabled}
						client={client}
						onSessionExpired={onSessionExpired}
						onChange={(patch) => updateItem(index, patch)}
						onRemove={() => removeItem(index)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, items: [...items, createMediaImage('grid-img')] })}
				>
					<RiAddLine />
					Add grid image
				</Button>
			</div>
		</div>
	);
}

export function ImageCarouselBlockEditor({
	block,
	disabled,
	errors,
	client,
	onSessionExpired,
	onChange
}: {
	block: ArticleImageCarouselBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: ArticleImageCarouselBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const slides = block.slides.length > 0 ? block.slides : [createMediaImage('slide')];

	const updateSlide = (index: number, patch: Partial<ArticleMediaImage>) => {
		const next = slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide));
		onChange({ ...block, slides: next });
	};

	const removeSlide = (index: number) => {
		const next = slides.filter((_, i) => i !== index);
		onChange({ ...block, slides: next.length > 0 ? next : [createMediaImage('slide')] });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					id={`${prefix}-title`}
					label="Carousel title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="Optional carousel heading"
					disabled={disabled}
					error={errors.slides}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="Carousel subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
			</div>

			<div className="space-y-3">
				{slides.map((slide, index) => (
					<MediaImageItemCard
						key={slide.id}
						idPrefix={`${prefix}-slide`}
						itemLabel="Slide"
						index={index}
						item={slide}
						canRemove={slides.length > 1}
						disabled={disabled}
						client={client}
						onSessionExpired={onSessionExpired}
						onChange={(patch) => updateSlide(index, patch)}
						onRemove={() => removeSlide(index)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, slides: [...slides, createMediaImage('slide')] })}
				>
					<RiAddLine />
					Add slide
				</Button>
			</div>
		</div>
	);
}
