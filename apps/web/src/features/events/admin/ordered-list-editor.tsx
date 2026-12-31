import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';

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

export function useOrderedListEditor<T>(
	items: readonly T[],
	onChange: (items: T[]) => void,
	createEmpty: () => T
) {
	const { rowKeys, addKey, moveKey, removeKey } = useStableRowKeys(items.length);

	return {
		rowKeys,
		add: () => {
			addKey();
			onChange([...items, createEmpty()]);
		},
		updateAt: (index: number, nextItem: T) => onChange(updateItemAt(items, index, nextItem)),
		moveUp: (index: number) => {
			moveKey(index, index - 1);
			onChange(moveItem(items, index, index - 1));
		},
		moveDown: (index: number) => {
			moveKey(index, index + 1);
			onChange(moveItem(items, index, index + 1));
		},
		remove: (index: number) => {
			removeKey(index);
			onChange(items.filter((_, i) => i !== index));
		}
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

export function ListEditorSection({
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

export function RowActions({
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
