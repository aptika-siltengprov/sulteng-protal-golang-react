import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { NavNestedChild, NavSubItem } from '../model';

export interface SubItemCardProps {
	item: NavSubItem;
	disabled: boolean;
	onUpdate: (patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description' | 'badge'>>) => void;
	onDelete: () => void;
	onAddChild: (child: { label: string; href: string }) => void;
	onUpdateChild: (childId: string, patch: { label?: string; href?: string }) => void;
	onDeleteChild: (childId: string) => void;
}

export function SubItemCard({
	item,
	disabled,
	onUpdate,
	onDelete,
	onAddChild,
	onUpdateChild,
	onDeleteChild
}: SubItemCardProps) {
	const [newChildLabel, setNewChildLabel] = useState('');
	const [newChildHref, setNewChildHref] = useState('/');

	const handleAddChild = () => {
		if (!newChildLabel.trim()) return;
		onAddChild({ label: newChildLabel, href: newChildHref });
		setNewChildLabel('');
		setNewChildHref('/');
	};

	return (
		<div className="grid gap-2.5 py-3 first:pt-1 last:pb-1">
			<div className="flex flex-wrap items-center gap-2">
				<Input
					aria-label="Sub-item label"
					value={item.label}
					disabled={disabled}
					onChange={(e) => onUpdate({ label: e.target.value })}
					className="min-w-[140px] flex-1"
				/>
				<Input
					aria-label="Sub-item href"
					value={item.href}
					disabled={disabled}
					onChange={(e) => onUpdate({ href: e.target.value })}
					className="w-36"
				/>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="text-destructive hover:text-destructive shrink-0"
					aria-label={`Delete sub-item ${item.label}`}
					disabled={disabled}
					onClick={onDelete}
				>
					<RiDeleteBinLine className="size-3.5" />
				</Button>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Input
					aria-label="Sub-item description"
					value={item.description ?? ''}
					placeholder="Optional description"
					disabled={disabled}
					onChange={(e) => onUpdate({ description: e.target.value || undefined })}
					className="h-8 min-w-[160px] flex-1 text-xs"
				/>
				<Input
					aria-label="Sub-item badge"
					value={item.badge ?? ''}
					placeholder="Badge (optional)"
					disabled={disabled}
					onChange={(e) => onUpdate({ badge: e.target.value || undefined })}
					className="h-8 w-36 text-xs"
				/>
			</div>

			<div className="border-border ml-2 grid gap-1.5 border-l border-dashed pl-4">
				{(item.children ?? []).map((child) => (
					<NestedChildRow
						key={child.id}
						child={child}
						disabled={disabled}
						onUpdate={(patch) => onUpdateChild(child.id, patch)}
						onDelete={() => onDeleteChild(child.id)}
					/>
				))}
				<div className="flex flex-wrap items-center gap-2 pt-1">
					<Input
						aria-label={`New child under ${item.label}`}
						value={newChildLabel}
						onChange={(e) => setNewChildLabel(e.target.value)}
						placeholder="Add level-3 link"
						className="h-8 min-w-[120px] flex-1 text-xs"
						disabled={disabled}
					/>
					<Input
						aria-label={`New child href under ${item.label}`}
						value={newChildHref}
						onChange={(e) => setNewChildHref(e.target.value)}
						placeholder="/path"
						className="h-8 w-32 text-xs"
						disabled={disabled}
					/>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={disabled}
						onClick={handleAddChild}
					>
						<RiAddLine />
						Add child
					</Button>
				</div>
			</div>
		</div>
	);
}

interface NestedChildRowProps {
	child: NavNestedChild;
	disabled: boolean;
	onUpdate: (patch: { label?: string; href?: string }) => void;
	onDelete: () => void;
}

function NestedChildRow({ child, disabled, onUpdate, onDelete }: NestedChildRowProps) {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Input
				aria-label="Child link label"
				value={child.label}
				disabled={disabled}
				onChange={(e) => onUpdate({ label: e.target.value })}
				className="h-8 min-w-[120px] flex-1 text-xs"
			/>
			<Input
				aria-label="Child link href"
				value={child.href}
				disabled={disabled}
				onChange={(e) => onUpdate({ href: e.target.value })}
				className="h-8 w-32 text-xs"
			/>
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				className="text-destructive hover:text-destructive shrink-0"
				aria-label={`Delete child ${child.label}`}
				disabled={disabled}
				onClick={onDelete}
			>
				<RiDeleteBinLine className="size-3.5" />
			</Button>
		</div>
	);
}
