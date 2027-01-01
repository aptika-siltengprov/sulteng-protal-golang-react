import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import type { EditorialArticleBlock } from '../model';
import type { ArticleDividerBlock, ArticleQuoteBlock, ArticleTextBlock } from '../model.blocks';
import { CalloutBlockEditor } from './callout-block-editor';
import { ListBlockEditor } from './list-block-editor';

export type BlockFieldErrors = Record<string, string>;

interface EditorialBlockEditorProps {
	block: EditorialArticleBlock;
	disabled: boolean;
	errors?: BlockFieldErrors;
	onChange: (next: EditorialArticleBlock) => void;
}

export function EditorialBlockEditor({
	block,
	disabled,
	errors = {},
	onChange
}: EditorialBlockEditorProps) {
	switch (block.type) {
		case 'text':
			return (
				<TextBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'quote':
			return (
				<QuoteBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'callout':
			return (
				<CalloutBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'list':
			return (
				<ListBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'divider':
			return <DividerBlockEditor block={block} disabled={disabled} onChange={onChange} />;
	}
}

function TextBlockEditor({
	block,
	disabled,
	errors,
	onChange
}: {
	block: ArticleTextBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	onChange: (next: ArticleTextBlock) => void;
}) {
	const prefix = `block-${block.id}`;

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)_120px]">
				<FormField
					id={`${prefix}-index-label`}
					label="Index label"
					value={block.indexLabel ?? ''}
					onValueChange={(value) => onChange({ ...block, indexLabel: value })}
					placeholder="01"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-heading`}
					label="Heading"
					value={block.heading ?? ''}
					onValueChange={(value) => onChange({ ...block, heading: value })}
					placeholder="Section heading"
					disabled={disabled}
				/>
				<FormField<'2' | '3'>
					id={`${prefix}-heading-level`}
					label="Level"
					type="select"
					options={[
						{ value: '2', label: 'H2' },
						{ value: '3', label: 'H3' }
					]}
					value={String(block.headingLevel ?? 2) as '2' | '3'}
					onValueChange={(value: '2' | '3') =>
						onChange({ ...block, headingLevel: value === '3' ? 3 : 2 })
					}
					disabled={disabled}
				/>
			</div>

			<div className="flex flex-wrap gap-6">
				<FormField
					id={`${prefix}-lead`}
					label="Lead paragraph"
					type="switch"
					checked={Boolean(block.lead)}
					onCheckedChange={(checked) => onChange({ ...block, lead: checked })}
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-drop-cap`}
					label="Drop cap"
					type="switch"
					checked={Boolean(block.dropCap)}
					onCheckedChange={(checked) => onChange({ ...block, dropCap: checked })}
					disabled={disabled}
				/>
			</div>

			<RichTextEditor
				id={`${prefix}-content`}
				label="Content"
				value={block.content}
				onValueChange={(value) => onChange({ ...block, content: value })}
				placeholder="Write text block content..."
				disabled={disabled}
				error={errors.content}
			/>
		</div>
	);
}

function QuoteBlockEditor({
	block,
	disabled,
	errors,
	onChange
}: {
	block: ArticleQuoteBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	onChange: (next: ArticleQuoteBlock) => void;
}) {
	const prefix = `block-${block.id}`;

	return (
		<div className="space-y-4">
			<RichTextEditor
				id={`${prefix}-quote`}
				label="Quote text"
				value={block.quote}
				onValueChange={(value) => onChange({ ...block, quote: value })}
				placeholder="Enter the direct quote..."
				disabled={disabled}
				error={errors.quote}
			/>
			<div className="grid gap-4 sm:grid-cols-3">
				<FormField
					id={`${prefix}-speaker`}
					label="Speaker"
					value={block.speaker}
					onValueChange={(value) => onChange({ ...block, speaker: value })}
					placeholder="Full name"
					disabled={disabled}
					error={errors.speaker}
				/>
				<FormField
					id={`${prefix}-role`}
					label="Role"
					value={block.role}
					onValueChange={(value) => onChange({ ...block, role: value })}
					placeholder="Title or position"
					disabled={disabled}
					error={errors.role}
				/>
				<FormField
					id={`${prefix}-institution`}
					label="Institution"
					value={block.institution ?? ''}
					onValueChange={(value) => onChange({ ...block, institution: value })}
					placeholder="Optional"
					disabled={disabled}
				/>
			</div>
		</div>
	);
}

function DividerBlockEditor({
	block,
	disabled,
	onChange
}: {
	block: ArticleDividerBlock;
	disabled: boolean;
	onChange: (next: ArticleDividerBlock) => void;
}) {
	return (
		<FormField
			id={`block-${block.id}-label`}
			label="Divider label"
			value={block.label ?? ''}
			onValueChange={(value) => onChange({ ...block, label: value })}
			placeholder="Optional section break label"
			disabled={disabled}
		/>
	);
}
