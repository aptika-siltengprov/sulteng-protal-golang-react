import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Button } from '@/components/ui/button';
import type { ArticleCalloutBlock } from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

function CalloutBulletItem({
	id,
	index,
	value,
	disabled,
	onChange,
	onRemove
}: {
	id: string;
	index: number;
	value: string;
	disabled: boolean;
	onChange: (value: string) => void;
	onRemove: () => void;
}) {
	return (
		<div className="flex items-start gap-2">
			<div className="flex-1">
				<FormField
					id={id}
					label={`Bullet ${index + 1}`}
					value={value}
					onValueChange={onChange}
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
				onClick={onRemove}
			>
				<RiDeleteBinLine />
			</Button>
		</div>
	);
}

export function CalloutBlockEditor({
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

			<RichTextEditor
				id={`${prefix}-body`}
				label="Callout body"
				value={block.body}
				onValueChange={(value) => onChange({ ...block, body: value })}
				placeholder="Callout message..."
				disabled={disabled}
				error={errors.body}
			/>

			<div className="space-y-3">
				{items.map((item, index) => (
					<CalloutBulletItem
						key={index}
						id={`${prefix}-item-${index}`}
						index={index}
						value={item}
						disabled={disabled}
						onChange={(value) => updateItem(index, value)}
						onRemove={() => removeItem(index)}
					/>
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
