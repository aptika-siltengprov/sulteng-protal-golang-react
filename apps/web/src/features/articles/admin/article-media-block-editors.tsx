import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { MediaArticleBlock } from '../model';
import type { BlockFieldErrors } from './article-editorial-block-editors';
import {
	ImageBlockEditor,
	ImageCarouselBlockEditor,
	ImageGridBlockEditor
} from './image-block-editors';
import { VideoBlockEditor } from './video-block-editor';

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
