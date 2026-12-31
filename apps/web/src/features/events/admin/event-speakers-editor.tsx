import { Input } from '@/components/ui/input';
import type { EventSpeakerDraft } from '../model';
import { ListEditorSection, RowActions, useOrderedListEditor } from './ordered-list-editor';

interface SpeakerItemRowProps {
	item: EventSpeakerDraft;
	index: number;
	count: number;
	disabled?: boolean;
	onUpdate: (patch: Partial<EventSpeakerDraft>) => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onRemove: () => void;
}

function SpeakerItemRow({
	item,
	index,
	count,
	disabled,
	onUpdate,
	onMoveUp,
	onMoveDown,
	onRemove
}: SpeakerItemRowProps) {
	return (
		<div className="space-y-3 rounded-lg border p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-muted-foreground text-xs font-medium">Speaker {index + 1}</span>
				<RowActions
					label={`speaker ${index + 1}`}
					index={index}
					count={count}
					disabled={disabled}
					onMoveUp={onMoveUp}
					onMoveDown={onMoveDown}
					onRemove={onRemove}
				/>
			</div>
			<div className="grid gap-3 md:grid-cols-3">
				<Input
					aria-label={`Speaker ${index + 1} name`}
					placeholder="Name"
					disabled={disabled}
					value={item.name}
					onChange={(e) => onUpdate({ name: e.target.value })}
				/>
				<Input
					aria-label={`Speaker ${index + 1} role`}
					placeholder="Role / title"
					disabled={disabled}
					value={item.role}
					onChange={(e) => onUpdate({ role: e.target.value })}
				/>
				<Input
					aria-label={`Speaker ${index + 1} institution`}
					placeholder="Institution"
					disabled={disabled}
					value={item.institution}
					onChange={(e) => onUpdate({ institution: e.target.value })}
				/>
			</div>
		</div>
	);
}

export interface EventSpeakersEditorProps {
	items: EventSpeakerDraft[];
	disabled?: boolean;
	error?: string;
	onChange: (items: EventSpeakerDraft[]) => void;
}

export function EventSpeakersEditor({
	items,
	disabled,
	error,
	onChange
}: EventSpeakersEditorProps) {
	const list = useOrderedListEditor(items, onChange, () => ({
		name: '',
		role: '',
		institution: ''
	}));

	return (
		<ListEditorSection
			label="Speakers"
			addLabel="Add speaker"
			emptyText="No speakers added."
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={list.add}
		>
			<div className="space-y-3">
				{items.map((item, index) => (
					<SpeakerItemRow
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
