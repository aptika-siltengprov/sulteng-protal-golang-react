import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { NavMegaColumn, NavSubItem } from '../model';
import { SubItemCard } from './sub-item-card';

export interface MegaColumnCardProps {
	column: NavMegaColumn;
	disabled: boolean;
	onUpdateTitle: (title: string) => void;
	onDelete: () => void;
	onAddItem: (item: { label: string; href: string }) => void;
	onUpdateItem: (
		itemId: string,
		patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description' | 'badge'>>
	) => void;
	onDeleteItem: (itemId: string) => void;
	onAddChild: (parentSubId: string, child: { label: string; href: string }) => void;
	onUpdateChild: (
		parentSubId: string,
		childId: string,
		patch: { label?: string; href?: string }
	) => void;
	onDeleteChild: (parentSubId: string, childId: string) => void;
}

export function MegaColumnCard({
	column,
	disabled,
	onUpdateTitle,
	onDelete,
	onAddItem,
	onUpdateItem,
	onDeleteItem,
	onAddChild,
	onUpdateChild,
	onDeleteChild
}: MegaColumnCardProps) {
	const [newItemLabel, setNewItemLabel] = useState('');
	const [newItemHref, setNewItemHref] = useState('/');

	const handleAddItem = () => {
		if (!newItemLabel.trim()) return;
		onAddItem({ label: newItemLabel, href: newItemHref });
		setNewItemLabel('');
		setNewItemHref('/');
	};

	return (
		<div className="grid gap-3 py-4 first:pt-1 last:pb-1">
			<div className="flex items-center gap-2">
				<Input
					aria-label="Column title"
					value={column.title}
					disabled={disabled}
					onChange={(e) => onUpdateTitle(e.target.value)}
					className="font-medium"
				/>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="text-destructive hover:text-destructive shrink-0"
					aria-label={`Delete column ${column.title}`}
					disabled={disabled}
					onClick={onDelete}
				>
					<RiDeleteBinLine />
				</Button>
			</div>

			<div className="border-border ml-2 grid gap-2 border-l border-dashed pl-4">
				<div className="divide-border divide-y divide-dashed">
					{column.items.map((item) => (
						<SubItemCard
							key={item.id}
							item={item}
							disabled={disabled}
							onUpdate={(patch) => onUpdateItem(item.id, patch)}
							onDelete={() => onDeleteItem(item.id)}
							onAddChild={(child) => onAddChild(item.id, child)}
							onUpdateChild={(childId, patch) => onUpdateChild(item.id, childId, patch)}
							onDeleteChild={(childId) => onDeleteChild(item.id, childId)}
						/>
					))}
				</div>

				<div className="border-border flex flex-wrap items-end gap-2 border-t border-dashed pt-2.5">
					<Input
						aria-label={`New item in ${column.title}`}
						value={newItemLabel}
						onChange={(e) => setNewItemLabel(e.target.value)}
						placeholder="Item label"
						className="min-w-[140px] flex-1"
						disabled={disabled}
					/>
					<Input
						aria-label={`New item href in ${column.title}`}
						value={newItemHref}
						onChange={(e) => setNewItemHref(e.target.value)}
						placeholder="/path"
						className="w-36"
						disabled={disabled}
					/>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						disabled={disabled}
						onClick={handleAddItem}
					>
						<RiAddLine />
						Add item
					</Button>
				</div>
			</div>
		</div>
	);
}
