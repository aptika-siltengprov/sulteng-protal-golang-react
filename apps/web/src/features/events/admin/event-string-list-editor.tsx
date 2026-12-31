import { Input } from '@/components/ui/input';
import { ListEditorSection, RowActions, useOrderedListEditor } from './ordered-list-editor';

interface StringListItemRowProps {
	value: string;
	itemLabel: string;
	placeholder: string;
	index: number;
	count: number;
	disabled?: boolean;
	onUpdate: (value: string) => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onRemove: () => void;
}

function StringListItemRow({
	value,
	itemLabel,
	placeholder,
	index,
	count,
	disabled,
	onUpdate,
	onMoveUp,
	onMoveDown,
	onRemove
}: StringListItemRowProps) {
	return (
		<div className="flex items-center gap-2">
			<Input
				aria-label={`${itemLabel} ${index + 1}`}
				placeholder={placeholder}
				disabled={disabled}
				value={value}
				onChange={(e) => onUpdate(e.target.value)}
			/>
			<RowActions
				label={`${itemLabel.toLowerCase()} ${index + 1}`}
				index={index}
				count={count}
				disabled={disabled}
				onMoveUp={onMoveUp}
				onMoveDown={onMoveDown}
				onRemove={onRemove}
			/>
		</div>
	);
}

export interface EventStringListEditorProps {
	label: string;
	itemLabel: string;
	addLabel: string;
	emptyText: string;
	placeholder: string;
	items: string[];
	disabled?: boolean;
	error?: string;
	onChange: (items: string[]) => void;
}

export function EventStringListEditor({
	label,
	itemLabel,
	addLabel,
	emptyText,
	placeholder,
	items,
	disabled,
	error,
	onChange
}: EventStringListEditorProps) {
	const list = useOrderedListEditor(items, onChange, () => '');

	return (
		<ListEditorSection
			label={label}
			addLabel={addLabel}
			emptyText={emptyText}
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={list.add}
		>
			<div className="space-y-2">
				{items.map((item, index) => (
					<StringListItemRow
						key={list.rowKeys[index]}
						value={item}
						itemLabel={itemLabel}
						placeholder={placeholder}
						index={index}
						count={items.length}
						disabled={disabled}
						onUpdate={(nextValue) => list.updateAt(index, nextValue)}
						onMoveUp={() => list.moveUp(index)}
						onMoveDown={() => list.moveDown(index)}
						onRemove={() => list.remove(index)}
					/>
				))}
			</div>
		</ListEditorSection>
	);
}
