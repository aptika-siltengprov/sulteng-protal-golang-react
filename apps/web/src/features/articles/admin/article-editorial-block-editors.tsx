import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import type {
	ArticleCalloutBlock,
	ArticleDividerBlock,
	ArticleListBlock,
	ArticleQuoteBlock,
	ArticleTextBlock
} from '../model.blocks';
import type { EditorialArticleBlock } from '../model';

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
	const paragraphs = block.paragraphs.length > 0 ? block.paragraphs : [''];

	const updateParagraph = (index: number, value: string) => {
		const next = [...paragraphs];
		next[index] = value;
		onChange({ ...block, paragraphs: next });
	};

	const removeParagraph = (index: number) => {
		const next = paragraphs.filter((_, i) => i !== index);
		onChange({ ...block, paragraphs: next.length > 0 ? next : [''] });
	};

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

			<div className="space-y-3">
				{paragraphs.map((paragraph, index) => (
					<div key={index} className="flex items-start gap-2">
						<div className="flex-1">
							<FormField
								id={`${prefix}-paragraph-${index}`}
								label={`Paragraph ${index + 1}`}
								type="textarea"
								rows={3}
								value={paragraph}
								onValueChange={(value) => updateParagraph(index, value)}
								placeholder="Write paragraph text..."
								disabled={disabled}
								error={index === 0 ? errors.paragraphs : undefined}
							/>
						</div>
						{paragraphs.length > 1 ? (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="mt-7 shrink-0"
								aria-label={`Remove paragraph ${index + 1}`}
								disabled={disabled}
								onClick={() => removeParagraph(index)}
							>
								<RiDeleteBinLine />
							</Button>
						) : null}
					</div>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, paragraphs: [...paragraphs, ''] })}
				>
					<RiAddLine />
					Add paragraph
				</Button>
			</div>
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
			<FormField
				id={`${prefix}-quote`}
				label="Quote text"
				type="textarea"
				rows={3}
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

function CalloutBlockEditor({
	block,
	disabled,
	errors,
	onChange
}: {
	block: ArticleCalloutBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	onChange: (next: ArticleCalloutBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const items = block.items ?? [];

	const updateItem = (index: number, value: string) => {
		const next = [...items];
		next[index] = value;
		onChange({ ...block, items: next });
	};

	const removeItem = (index: number) => {
		onChange({ ...block, items: items.filter((_, i) => i !== index) });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
				<FormField<'info' | 'notice' | 'legal'>
					id={`${prefix}-tone`}
					label="Tone"
					type="select"
					options={[
						{ value: 'info', label: 'Info' },
						{ value: 'notice', label: 'Notice' },
						{ value: 'legal', label: 'Legal' }
					]}
					value={block.tone}
					onValueChange={(value: 'info' | 'notice' | 'legal') =>
						onChange({ ...block, tone: value })
					}
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-eyebrow`}
					label="Eyebrow"
					value={block.eyebrow}
					onValueChange={(value) => onChange({ ...block, eyebrow: value })}
					placeholder="e.g. Important notice"
					disabled={disabled}
					error={errors.eyebrow}
				/>
			</div>

			<FormField
				id={`${prefix}-title`}
				label="Callout title"
				value={block.title}
				onValueChange={(value) => onChange({ ...block, title: value })}
				placeholder="Callout heading"
				disabled={disabled}
				error={errors.title}
			/>

			<FormField
				id={`${prefix}-body`}
				label="Callout body"
				type="textarea"
				rows={3}
				value={block.body}
				onValueChange={(value) => onChange({ ...block, body: value })}
				placeholder="Callout message..."
				disabled={disabled}
				error={errors.body}
			/>

			<div className="space-y-3">
				{items.map((item, index) => (
					<div key={index} className="flex items-start gap-2">
						<div className="flex-1">
							<FormField
								id={`${prefix}-item-${index}`}
								label={`Bullet ${index + 1}`}
								value={item}
								onValueChange={(value) => updateItem(index, value)}
								placeholder="Optional callout item"
								disabled={disabled}
							/>
						</div>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="mt-7 shrink-0"
							aria-label={`Remove bullet ${index + 1}`}
							disabled={disabled}
							onClick={() => removeItem(index)}
						>
							<RiDeleteBinLine />
						</Button>
					</div>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, items: [...items, ''] })}
				>
					<RiAddLine />
					Add bullet item
				</Button>
			</div>
		</div>
	);
}

function ListBlockEditor({
	block,
	disabled,
	errors,
	onChange
}: {
	block: ArticleListBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	onChange: (next: ArticleListBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const items = block.items.length > 0 ? block.items : [{ label: '', text: '' }];

	const updateItem = (index: number, patch: Partial<{ label?: string; text: string }>) => {
		const next = items.map((item, i) => (i === index ? { ...item, ...patch } : item));
		onChange({ ...block, items: next });
	};

	const removeItem = (index: number) => {
		const next = items.filter((_, i) => i !== index);
		onChange({ ...block, items: next.length > 0 ? next : [{ label: '', text: '' }] });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
				<FormField
					id={`${prefix}-title`}
					label="List title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="Optional list heading"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-ordered`}
					label="Ordered list"
					type="switch"
					checked={Boolean(block.ordered)}
					onCheckedChange={(checked) => onChange({ ...block, ordered: checked })}
					disabled={disabled}
				/>
			</div>

			<div className="space-y-3">
				{items.map((item, index) => (
					<div key={index} className="flex items-start gap-2">
						<div className="grid flex-1 gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
							<FormField
								id={`${prefix}-item-${index}-label`}
								label={`Item ${index + 1} label`}
								value={item.label ?? ''}
								onValueChange={(value) => updateItem(index, { label: value })}
								placeholder="Optional label"
								disabled={disabled}
							/>
							<FormField
								id={`${prefix}-item-${index}-text`}
								label={`Item ${index + 1} text`}
								value={item.text}
								onValueChange={(value) => updateItem(index, { text: value })}
								placeholder="List item text"
								disabled={disabled}
								error={index === 0 ? errors.items : undefined}
							/>
						</div>
						{items.length > 1 ? (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="mt-7 shrink-0"
								aria-label={`Remove item ${index + 1}`}
								disabled={disabled}
								onClick={() => removeItem(index)}
							>
								<RiDeleteBinLine />
							</Button>
						) : null}
					</div>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, items: [...items, { label: '', text: '' }] })}
				>
					<RiAddLine />
					Add list item
				</Button>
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
