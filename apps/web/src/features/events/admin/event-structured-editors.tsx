import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react';
import { Button } from '@/components/ui/button';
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

export interface EventRundownEditorProps {
	items: EventRundownDraft[];
	disabled?: boolean;
	onChange: (items: EventRundownDraft[]) => void;
}

export function EventRundownEditor({ items, disabled, onChange }: EventRundownEditorProps) {
	function updateAt(index: number, patch: Partial<EventRundownDraft>) {
		onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
	}

	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between gap-2">
				<Label>Rundown</Label>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange([...items, { time: '', title: '', speaker: '', note: '' }])}
				>
					<RiAddLine className="size-4" />
					Add rundown item
				</Button>
			</div>
			{items.length === 0 ? (
				<p className="text-muted-foreground text-sm">No rundown items added.</p>
			) : (
				<div className="space-y-3">
					{items.map((item, index) => (
						<div key={index} className="space-y-3 rounded-lg border p-3">
							<div className="flex items-center justify-between gap-2">
								<span className="text-muted-foreground text-xs font-medium">
									Rundown item {index + 1}
								</span>
								<RowActions
									label={`rundown item ${index + 1}`}
									index={index}
									count={items.length}
									disabled={disabled}
									onMoveUp={() => onChange(moveItem(items, index, index - 1))}
									onMoveDown={() => onChange(moveItem(items, index, index + 1))}
									onRemove={() => onChange(items.filter((_, i) => i !== index))}
								/>
							</div>
							<div className="grid gap-3 md:grid-cols-2">
								<Input
									aria-label={`Rundown item ${index + 1} time`}
									placeholder="Time (e.g. 09:00)"
									disabled={disabled}
									value={item.time}
									onChange={(e) => updateAt(index, { time: e.target.value })}
								/>
								<Input
									aria-label={`Rundown item ${index + 1} title`}
									placeholder="Session title"
									disabled={disabled}
									value={item.title}
									onChange={(e) => updateAt(index, { title: e.target.value })}
								/>
								<Input
									aria-label={`Rundown item ${index + 1} speaker`}
									placeholder="Speaker (optional)"
									disabled={disabled}
									value={item.speaker}
									onChange={(e) => updateAt(index, { speaker: e.target.value })}
								/>
								<Input
									aria-label={`Rundown item ${index + 1} note`}
									placeholder="Note (optional)"
									disabled={disabled}
									value={item.note}
									onChange={(e) => updateAt(index, { note: e.target.value })}
								/>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export interface EventSpeakersEditorProps {
	items: EventSpeakerDraft[];
	disabled?: boolean;
	onChange: (items: EventSpeakerDraft[]) => void;
}

export function EventSpeakersEditor({ items, disabled, onChange }: EventSpeakersEditorProps) {
	function updateAt(index: number, patch: Partial<EventSpeakerDraft>) {
		onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
	}

	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between gap-2">
				<Label>Speakers</Label>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange([...items, { name: '', role: '', institution: '' }])}
				>
					<RiAddLine className="size-4" />
					Add speaker
				</Button>
			</div>
			{items.length === 0 ? (
				<p className="text-muted-foreground text-sm">No speakers added.</p>
			) : (
				<div className="space-y-3">
					{items.map((item, index) => (
						<div key={index} className="space-y-3 rounded-lg border p-3">
							<div className="flex items-center justify-between gap-2">
								<span className="text-muted-foreground text-xs font-medium">
									Speaker {index + 1}
								</span>
								<RowActions
									label={`speaker ${index + 1}`}
									index={index}
									count={items.length}
									disabled={disabled}
									onMoveUp={() => onChange(moveItem(items, index, index - 1))}
									onMoveDown={() => onChange(moveItem(items, index, index + 1))}
									onRemove={() => onChange(items.filter((_, i) => i !== index))}
								/>
							</div>
							<div className="grid gap-3 md:grid-cols-3">
								<Input
									aria-label={`Speaker ${index + 1} name`}
									placeholder="Name"
									disabled={disabled}
									value={item.name}
									onChange={(e) => updateAt(index, { name: e.target.value })}
								/>
								<Input
									aria-label={`Speaker ${index + 1} role`}
									placeholder="Role / title"
									disabled={disabled}
									value={item.role}
									onChange={(e) => updateAt(index, { role: e.target.value })}
								/>
								<Input
									aria-label={`Speaker ${index + 1} institution`}
									placeholder="Institution"
									disabled={disabled}
									value={item.institution}
									onChange={(e) => updateAt(index, { institution: e.target.value })}
								/>
							</div>
						</div>
					))}
				</div>
			)}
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
	onChange
}: EventStringListEditorProps) {
	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between gap-2">
				<Label>{label}</Label>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange([...items, ''])}
				>
					<RiAddLine className="size-4" />
					{addLabel}
				</Button>
			</div>
			{items.length === 0 ? (
				<p className="text-muted-foreground text-sm">{emptyText}</p>
			) : (
				<div className="space-y-2">
					{items.map((item, index) => (
						<div key={index} className="flex items-center gap-2">
							<Input
								aria-label={`${itemLabel} ${index + 1}`}
								placeholder={placeholder}
								disabled={disabled}
								value={item}
								onChange={(e) => onChange(items.map((v, i) => (i === index ? e.target.value : v)))}
							/>
							<RowActions
								label={`${itemLabel.toLowerCase()} ${index + 1}`}
								index={index}
								count={items.length}
								disabled={disabled}
								onMoveUp={() => onChange(moveItem(items, index, index - 1))}
								onMoveDown={() => onChange(moveItem(items, index, index + 1))}
								onRemove={() => onChange(items.filter((_, i) => i !== index))}
							/>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
