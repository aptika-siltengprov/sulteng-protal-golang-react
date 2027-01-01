import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import type { ArticleListBlock } from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

function ListItemRow({
	prefix,
	index,
	item,
	error,
	canRemove,
	disabled,
	onChange,
	onRemove
}: {
	prefix: string;
	index: number;
	item: { label?: string; text: string };
	error?: string;
	canRemove: boolean;
	disabled: boolean;
	onChange: (patch: Partial<{ label?: string; text: string }>) => void;
	onRemove: () => void;
}) {
	return (
		<div className="flex items-start gap-2">
			<div className="grid flex-1 gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
				<FormField
					id={`${prefix}-item-${index}-label`}
					label={`Item ${index + 1} label`}
					value={item.label ?? ''}
					onValueChange={(value) => onChange({ label: value })}
					placeholder="Optional label"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-item-${index}-text`}
					label={`Item ${index + 1} text`}
					value={item.text}
					onValueChange={(value) => onChange({ text: value })}
					placeholder="List item text"
					disabled={disabled}
					error={error}
				/>
			</div>
			{canRemove ? (
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="mt-7 shrink-0"
					aria-label={`Remove item ${index + 1}`}
					disabled={disabled}
					onClick={onRemove}
				>
					<RiDeleteBinLine />
				</Button>
			) : null}
		</div>
	);
}

export function ListBlockEditor({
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
					<ListItemRow
						key={index}
						prefix={prefix}
						index={index}
						item={item}
						error={index === 0 ? errors.items : undefined}
						canRemove={items.length > 1}
						disabled={disabled}
						onChange={(patch) => updateItem(index, patch)}
						onRemove={() => removeItem(index)}
					/>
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
