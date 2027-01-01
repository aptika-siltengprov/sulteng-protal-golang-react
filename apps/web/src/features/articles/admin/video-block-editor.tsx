import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { AssetUploadInput, FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { ArticleVideoBlock, ArticleVideoChapter, VideoSourceType } from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

const VIDEO_SOURCE_OPTIONS: Array<{ value: VideoSourceType; label: string }> = [
	{ value: 'youtube', label: 'YouTube' },
	{ value: 'embed', label: 'Embed URL' },
	{ value: 'native', label: 'Native video (MP4/WebM)' }
];

const VIDEO_ORIENTATION_OPTIONS: Array<{ value: 'landscape' | 'portrait'; label: string }> = [
	{ value: 'landscape', label: 'Landscape (16:9)' },
	{ value: 'portrait', label: 'Portrait (9:16)' }
];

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

export function VideoBlockEditor({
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
