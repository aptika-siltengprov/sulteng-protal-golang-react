import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { EventRundownDraft, EventSpeakerDraft } from '../model';

function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
	if (to < 0 || to >= items.length || from === to) return [...items];
	const next = [...items];
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved!);
	return next;
}

function updateItemAt<T>(items: readonly T[], index: number, nextItem: T): T[] {
	return items.map((item, i) => (i === index ? nextItem : item));
}

function useStableRowKeys(count: number) {
	const counterRef = useRef(0);
	const makeKey = () => {
		counterRef.current += 1;
		return `row-${counterRef.current}`;
	};
	const [keys, setKeys] = useState<string[]>(() =>
		Array.from({ length: count }, (_, i) => `init-row-${i}`)
	);

	const syncKeys = (prev: string[], targetLength: number) => {
		if (prev.length === targetLength) return prev;
		if (prev.length > targetLength) return prev.slice(0, targetLength);
		return [...prev, ...Array.from({ length: targetLength - prev.length }, makeKey)];
	};

	const rowKeys = Array.from({ length: count }, (_, i) => keys[i] ?? `row-fallback-${i}`);

	return {
		rowKeys,
		addKey: () => setKeys((prev) => [...syncKeys(prev, count), makeKey()]),
		moveKey: (from: number, to: number) =>
			setKeys((prev) => moveItem(syncKeys(prev, count), from, to)),
		removeKey: (index: number) =>
			setKeys((prev) => syncKeys(prev, count).filter((_, i) => i !== index))
	};
}

interface ListEditorSectionProps {
	label: string;
	addLabel: string;
	emptyText: string;
	isEmpty: boolean;
	disabled?: boolean;
	error?: string;
	onAdd: () => void;
	children: ReactNode;
}

function ListEditorSection({
	label,
	addLabel,
	emptyText,
	isEmpty,
	disabled,
	error,
	onAdd,
	children
}: ListEditorSectionProps) {
	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between gap-2">
				<Label>{label}</Label>
				<Button type="button" variant="outline" size="sm" disabled={disabled} onClick={onAdd}>
					<RiAddLine className="size-4" />
					{addLabel}
				</Button>
			</div>
			{isEmpty ? <p className="text-muted-foreground text-sm">{emptyText}</p> : children}
			{error ? <FieldError>{error}</FieldError> : null}
		</div>
	);
}

interface RowActionsProps {
	label: string;
	index: number;
	count: number;
	disabled?: boolean;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onRemove: () => void;
}

function RowActions({
	label,
	index,
	count,
	disabled,
	onMoveUp,
	onMoveDown,
	onRemove
}: RowActionsProps) {
	return (
		<div className="flex shrink-0 items-center gap-1">
			<Button
				type="button"
				variant="outline"
				size="icon-xs"
				aria-label={`Move ${label} up`}
				disabled={disabled || index === 0}
				onClick={onMoveUp}
			>
				<RiArrowUpLine className="size-3.5" />
			</Button>
			<Button
				type="button"
				variant="outline"
				size="icon-xs"
				aria-label={`Move ${label} down`}
				disabled={disabled || index === count - 1}
				onClick={onMoveDown}
			>
				<RiArrowDownLine className="size-3.5" />
			</Button>
			<Button
				type="button"
				variant="outline"
				size="icon-xs"
				aria-label={`Remove ${label}`}
				disabled={disabled}
				onClick={onRemove}
			>
				<RiDeleteBinLine className="size-3.5" />
			</Button>
		</div>
	);
}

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
	const { rowKeys, addKey, moveKey, removeKey } = useStableRowKeys(items.length);

	return (
		<ListEditorSection
			label="Rundown"
			addLabel="Add rundown item"
			emptyText="No rundown items added."
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={() => {
				addKey();
				onChange([...items, { time: '', title: '', speaker: '', note: '' }]);
			}}
		>
			<div className="space-y-3">
				{items.map((item, index) => (
					<RundownItemRow
						key={rowKeys[index]}
						item={item}
						index={index}
						count={items.length}
						disabled={disabled}
						onUpdate={(patch) => onChange(updateItemAt(items, index, { ...item, ...patch }))}
						onMoveUp={() => {
							moveKey(index, index - 1);
							onChange(moveItem(items, index, index - 1));
						}}
						onMoveDown={() => {
							moveKey(index, index + 1);
							onChange(moveItem(items, index, index + 1));
						}}
						onRemove={() => {
							removeKey(index);
							onChange(items.filter((_, i) => i !== index));
						}}
					/>
				))}
			</div>
		</ListEditorSection>
	);
}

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
	const { rowKeys, addKey, moveKey, removeKey } = useStableRowKeys(items.length);

	return (
		<ListEditorSection
			label="Speakers"
			addLabel="Add speaker"
			emptyText="No speakers added."
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={() => {
				addKey();
				onChange([...items, { name: '', role: '', institution: '' }]);
			}}
		>
			<div className="space-y-3">
				{items.map((item, index) => (
					<SpeakerItemRow
						key={rowKeys[index]}
						item={item}
						index={index}
						count={items.length}
						disabled={disabled}
						onUpdate={(patch) => onChange(updateItemAt(items, index, { ...item, ...patch }))}
						onMoveUp={() => {
							moveKey(index, index - 1);
							onChange(moveItem(items, index, index - 1));
						}}
						onMoveDown={() => {
							moveKey(index, index + 1);
							onChange(moveItem(items, index, index + 1));
						}}
						onRemove={() => {
							removeKey(index);
							onChange(items.filter((_, i) => i !== index));
						}}
					/>
				))}
			</div>
		</ListEditorSection>
	);
}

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
	const { rowKeys, addKey, moveKey, removeKey } = useStableRowKeys(items.length);

	return (
		<ListEditorSection
			label={label}
			addLabel={addLabel}
			emptyText={emptyText}
			isEmpty={items.length === 0}
			disabled={disabled}
			error={error}
			onAdd={() => {
				addKey();
				onChange([...items, '']);
			}}
		>
			<div className="space-y-2">
				{items.map((item, index) => (
					<StringListItemRow
						key={rowKeys[index]}
						value={item}
						itemLabel={itemLabel}
						placeholder={placeholder}
						index={index}
						count={items.length}
						disabled={disabled}
						onUpdate={(nextValue) => onChange(updateItemAt(items, index, nextValue))}
						onMoveUp={() => {
							moveKey(index, index - 1);
							onChange(moveItem(items, index, index - 1));
						}}
						onMoveDown={() => {
							moveKey(index, index + 1);
							onChange(moveItem(items, index, index + 1));
						}}
						onRemove={() => {
							removeKey(index);
							onChange(items.filter((_, i) => i !== index));
						}}
					/>
				))}
			</div>
		</ListEditorSection>
	);
}
