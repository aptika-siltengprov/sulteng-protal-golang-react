import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { DataArticleBlock } from '../model';
import type { BlockFieldErrors } from './article-editorial-block-editors';
import { EventBlockEditor } from './event-block-editor';
import { FileBlockEditor } from './file-block-editor';
import { TableBlockEditor } from './table-block-editor';

export interface DataBlockEditorProps {
	block: DataArticleBlock;
	disabled: boolean;
	errors?: BlockFieldErrors;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: DataArticleBlock) => void;
}

export function DataBlockEditor({
	block,
	disabled,
	errors = {},
	client = defaultApiClient,
	onSessionExpired,
	onChange
}: DataBlockEditorProps) {
	switch (block.type) {
		case 'file':
			return (
				<FileBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
		case 'table':
			return (
				<TableBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'event':
			return (
				<EventBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onChange={onChange}
				/>
			);
	}
}
