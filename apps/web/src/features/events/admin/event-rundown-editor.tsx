import { Input } from '@/components/ui/input';
import type { EventRundownDraft } from '../model';
import { ListEditorSection, RowActions, useOrderedListEditor } from './ordered-list-editor';

interface RundownItemRowProps {
	item: EventRundownDraft;
	index: number;
	count: number;
	disabled?: boolean;
	onUpdate: (patch: Partial<EventRundownDraft>) => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onRemove: () => void;
}

function RundownItemRow({
	item,
	index,
	count,
	disabled,
	onUpdate,
	onMoveUp,
	onMoveDown,
	onRemove
}: RundownItemRowProps) {
	return (
		<div className="space-y-3 rounded-lg border p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-muted-foreground text-xs font-medium">Rundown item {index + 1}</span>
				<RowActions
					label={`rundown item ${index + 1}`}
					index={index}
					count={count}
					disabled={disabled}
					onMoveUp={onMoveUp}
					onMoveDown={onMoveDown}
					onRemove={onRemove}
				/>
			</div>
			<div className="grid gap-3 md:grid-cols-2">
				<Input
					aria-label={`Rundown item ${index + 1} time`}
					placeholder="Time (e.g. 09:00)"
					disabled={disabled}
					value={item.time}
					onChange={(e) => onUpdate({ time: e.target.value })}
				/>
				<Input
					aria-label={`Rundown item ${index + 1} title`}
					placeholder="Session title"
					disabled={disabled}
					value={item.title}
					onChange={(e) => onUpdate({ title: e.target.value })}
				/>
				<Input
					aria-label={`Rundown item ${index + 1} speaker`}
					placeholder="Speaker (optional)"
					disabled={disabled}
					value={item.speaker}
					onChange={(e) => onUpdate({ speaker: e.target.value })}
				/>
				<Input
					aria-label={`Rundown item ${index + 1} note`}
					placeholder="Note (optional)"
					disabled={disabled}
					value={item.note}
					onChange={(e) => onUpdate({ note: e.target.value })}
				/>
			</div>
		</div>
	);
}

export interface EventRundownEditorProps {
	items: EventRundownDraft[];
	disabled?: boolean;
	error?: string;
	onChange: (items: EventRundownDraft[]) => void;
}

export function EventRundownEditor({ items, disabled, error, onChange }: EventRundownEditorProps) {
	const list = useOrderedListEditor(items, onChange, () => ({
		time: '',
		title: '',
		speaker: '',
		note: ''
	}));

	return (
		<ListEditorSection
			label="Rundown"
			addLabel="Add rundown item"
			emptyText="No rundown items added."
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={list.add}
		>
			<div className="space-y-3">
				{items.map((item, index) => (
					<RundownItemRow
						key={list.rowKeys[index]}
						item={item}
						index={index}
						count={items.length}
						disabled={disabled}
						onUpdate={(patch) => list.updateAt(index, { ...item, ...patch })}
						onMoveUp={() => list.moveUp(index)}
						onMoveDown={() => list.moveDown(index)}
						onRemove={() => list.remove(index)}
					/>
				))}
			</div>
		</ListEditorSection>
	);
}
