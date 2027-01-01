import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { AssetUploadInput, FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { createMediaImage, type MediaArticleBlock } from '../model';
import type {
	ArticleImageBlock,
	ArticleImageCarouselBlock,
	ArticleImageGridBlock,
	ArticleMediaImage,
	ArticleVideoBlock,
	ArticleVideoChapter,
	ImageAspectRatio,
	ImageGridLayout,
	MediaOrientation,
	VideoSourceType
} from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

const ORIENTATION_OPTIONS: Array<{ value: MediaOrientation; label: string }> = [
	{ value: 'landscape', label: 'Landscape' },
	{ value: 'portrait', label: 'Portrait' },
	{ value: 'square', label: 'Square' }
];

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

const VIDEO_SOURCE_OPTIONS: Array<{ value: VideoSourceType; label: string }> = [
	{ value: 'youtube', label: 'YouTube' },
	{ value: 'embed', label: 'Embed URL' },
	{ value: 'native', label: 'Native video (MP4/WebM)' }
];

const VIDEO_ORIENTATION_OPTIONS: Array<{ value: 'landscape' | 'portrait'; label: string }> = [
	{ value: 'landscape', label: 'Landscape (16:9)' },
	{ value: 'portrait', label: 'Portrait (9:16)' }
];

export interface MediaBlockEditorProps {
	block: MediaArticleBlock;
	disabled: boolean;
	errors?: BlockFieldErrors;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: MediaArticleBlock) => void;
}

export function MediaBlockEditor({
	block,
	disabled,
	errors = {},
	client = defaultApiClient,
	onSessionExpired,
	onChange
}: MediaBlockEditorProps) {
	switch (block.type) {
		case 'image':
			return (
				<ImageBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
		case 'image-grid':
			return (
				<ImageGridBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
		case 'image-carousel':
			return (
				<ImageCarouselBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
		case 'video':
			return (
				<VideoBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
	}
}

function ImageBlockEditor({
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

function MediaImageItemCard({
	idPrefix,
	itemLabel,
	index,
	item,
	canRemove,
	disabled,
	client,
	onSessionExpired,
	onChange,
	onRemove
}: {
	idPrefix: string;
	itemLabel: string;
	index: number;
	item: ArticleMediaImage;
	canRemove: boolean;
	disabled: boolean;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (patch: Partial<ArticleMediaImage>) => void;
	onRemove: () => void;
}) {
	const label = `${itemLabel} ${index + 1}`;
	return (
		<div className="bg-muted/20 space-y-3 rounded-md border p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs font-medium">{label}</span>
				{canRemove ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Remove ${label.toLowerCase()}`}
						disabled={disabled}
						onClick={onRemove}
					>
						<RiDeleteBinLine />
					</Button>
				) : null}
			</div>

			<AssetUploadInput
				id={`${idPrefix}-${index}-src`}
				label={`${label} URL`}
				uploadLabel={`Upload ${label.toLowerCase()}`}
				kind="image"
				value={item.src}
				onValueChange={(value) => onChange({ src: value })}
				placeholder="https://example.go.id/images/photo.jpg"
				disabled={disabled}
				client={client}
				onSessionExpired={onSessionExpired}
			/>

			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id={`${idPrefix}-${index}-alt`}
					label={`${label} alt`}
					value={item.alt}
					onValueChange={(value) => onChange({ alt: value })}
					placeholder="Describe the image"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-caption`}
					label={`${label} caption`}
					value={item.caption ?? ''}
					onValueChange={(value) => onChange({ caption: value })}
					placeholder="Optional caption"
					disabled={disabled}
				/>
			</div>

			<div className="grid gap-3 sm:grid-cols-3">
				<FormField<MediaOrientation>
					id={`${idPrefix}-${index}-orientation`}
					label={`${label} orientation`}
					type="select"
					options={ORIENTATION_OPTIONS}
					value={item.orientation}
					onValueChange={(value: MediaOrientation) => onChange({ orientation: value })}
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-figure`}
					label={`${label} figure label`}
					value={item.figureLabel ?? ''}
					onValueChange={(value) => onChange({ figureLabel: value })}
					placeholder="Optional"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-credit`}
					label={`${label} credit`}
					value={item.credit ?? ''}
					onValueChange={(value) => onChange({ credit: value })}
					placeholder="Optional"
					disabled={disabled}
				/>
			</div>
		</div>
	);
}

function ImageGridBlockEditor({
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

function ImageCarouselBlockEditor({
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

function VideoChapterRow({
	prefix,
	index,
	chapter,
	disabled,
	onChange,
	onRemove
}: {
	prefix: string;
	index: number;
	chapter: ArticleVideoChapter;
	disabled: boolean;
	onChange: (patch: Partial<ArticleVideoChapter>) => void;
	onRemove: () => void;
}) {
	return (
		<div className="flex items-start gap-2">
			<div className="grid flex-1 gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
				<FormField
					id={`${prefix}-chapter-${index}-time`}
					label={`Chapter ${index + 1} time`}
					value={chapter.timeLabel}
					onValueChange={(value) => onChange({ timeLabel: value })}
					placeholder="00:00"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-chapter-${index}-title`}
					label={`Chapter ${index + 1} title`}
					value={chapter.title}
					onValueChange={(value) => onChange({ title: value })}
					placeholder="Segment title"
					disabled={disabled}
				/>
			</div>
			<Button
				type="button"
				variant="ghost"
				size="icon"
				className="mt-7 shrink-0"
				aria-label={`Remove chapter ${index + 1}`}
				disabled={disabled}
				onClick={onRemove}
			>
				<RiDeleteBinLine />
			</Button>
		</div>
	);
}

function VideoBlockEditor({
	block,
	disabled,
	errors,
	client,
	onSessionExpired,
	onChange
}: {
	block: ArticleVideoBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: ArticleVideoBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const chapters = block.chapters ?? [];

	const updateChapter = (index: number, patch: Partial<ArticleVideoChapter>) => {
		const next = chapters.map((ch, i) => (i === index ? { ...ch, ...patch } : ch));
		onChange({ ...block, chapters: next });
	};

	const removeChapter = (index: number) => {
		onChange({ ...block, chapters: chapters.filter((_, i) => i !== index) });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-2">
				<FormField<VideoSourceType>
					id={`${prefix}-source-type`}
					label="Source type"
					type="select"
					options={VIDEO_SOURCE_OPTIONS}
					value={block.sourceType}
					onValueChange={(value: VideoSourceType) => onChange({ ...block, sourceType: value })}
					disabled={disabled}
				/>
				<FormField<'landscape' | 'portrait'>
					id={`${prefix}-orientation`}
					label="Video orientation"
					type="select"
					options={VIDEO_ORIENTATION_OPTIONS}
					value={block.orientation}
					onValueChange={(value: 'landscape' | 'portrait') =>
						onChange({ ...block, orientation: value })
					}
					disabled={disabled}
				/>
			</div>

			<FormField
				id={`${prefix}-url`}
				label="Video URL"
				value={block.url}
				onValueChange={(value) => onChange({ ...block, url: value })}
				placeholder="https://www.youtube.com/watch?v=..."
				disabled={disabled}
				error={errors.url}
			/>

			<FormField
				id={`${prefix}-title`}
				label="Video title"
				value={block.title}
				onValueChange={(value) => onChange({ ...block, title: value })}
				placeholder="Video heading"
				disabled={disabled}
				error={errors.title}
			/>

			<FormField
				id={`${prefix}-caption`}
				label="Video caption"
				type="textarea"
				rows={2}
				value={block.caption}
				onValueChange={(value) => onChange({ ...block, caption: value })}
				placeholder="Brief description of the video..."
				disabled={disabled}
				error={errors.caption}
			/>

			<AssetUploadInput
				id={`${prefix}-poster`}
				label="Poster URL"
				uploadLabel="Upload video poster"
				kind="image"
				value={block.poster}
				onValueChange={(value) => onChange({ ...block, poster: value })}
				placeholder="https://example.go.id/images/poster.jpg"
				disabled={disabled}
				error={errors.poster}
				client={client}
				onSessionExpired={onSessionExpired}
			/>

			<div className="grid gap-4 sm:grid-cols-3">
				<FormField
					id={`${prefix}-poster-alt`}
					label="Poster alt text"
					value={block.posterAlt}
					onValueChange={(value) => onChange({ ...block, posterAlt: value })}
					placeholder="Describe the poster frame"
					disabled={disabled}
					error={errors.posterAlt}
				/>
				<FormField
					id={`${prefix}-duration`}
					label="Duration label"
					value={block.durationLabel ?? ''}
					onValueChange={(value) => onChange({ ...block, durationLabel: value })}
					placeholder="e.g. 03:45"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-credit`}
					label="Video credit"
					value={block.credit ?? ''}
					onValueChange={(value) => onChange({ ...block, credit: value })}
					placeholder="e.g. Diskominfo Sulteng"
					disabled={disabled}
				/>
			</div>

			<div className="space-y-3">
				{chapters.map((chapter, index) => (
					<VideoChapterRow
						key={index}
						prefix={prefix}
						index={index}
						chapter={chapter}
						disabled={disabled}
						onChange={(patch) => updateChapter(index, patch)}
						onRemove={() => removeChapter(index)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() =>
						onChange({ ...block, chapters: [...chapters, { timeLabel: '', title: '' }] })
					}
				>
					<RiAddLine />
					Add chapter
				</Button>
			</div>

			<RichTextEditor
				id={`${prefix}-transcript`}
				label="Transcript"
				value={block.transcript ?? ''}
				onValueChange={(value) => onChange({ ...block, transcript: value })}
				placeholder="Optional summary transcript"
				disabled={disabled}
				error={errors.transcript}
			/>
		</div>
	);
}
