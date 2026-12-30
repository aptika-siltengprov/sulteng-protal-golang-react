import {
	RiAddLine,
	RiArrowDownLine,
	RiArrowUpLine,
	RiDeleteBinLine,
	RiEyeLine,
	RiEyeOffLine
} from '@remixicon/react';
import { useState } from 'react';
import { FormField } from '@/components/common/forms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
	addMegaColumn,
	addMegaColumnItem,
	addNestedChildItem,
	addSubMenuItem,
	addTopMenuItem,
	deleteMegaColumn,
	deleteMegaColumnItem,
	deleteNestedChildItem,
	deleteSubMenuItem,
	deleteTopMenuItem,
	reorderTopMenuItem,
	updateMegaColumn,
	updateMegaColumnItem,
	updateMenuSpotlight,
	updateNestedChildItem,
	updateSubMenuItem,
	updateTopMenuItem,
	type NavMegaColumn,
	type NavMegaSpotlight,
	type NavMenuItem,
	type NavMenuType,
	type NavNestedChild,
	type NavSubItem
} from '../model';

const MENU_TYPE_OPTIONS = [
	{ value: 'link', label: 'Link' },
	{ value: 'dropdown', label: 'Dropdown' },
	{ value: 'mega', label: 'Mega-menu' }
] as const;

export interface MenuTreeBuilderProps {
	menus: ReadonlyArray<NavMenuItem>;
	disabled?: boolean;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

export function MenuTreeBuilder({ menus, disabled = false, onChange }: MenuTreeBuilderProps) {
	const [selectedMenuId, setSelectedMenuId] = useState<string | null>(menus[0]?.id ?? null);
	const [newLabel, setNewLabel] = useState('');
	const [newHref, setNewHref] = useState('/');
	const [newType, setNewType] = useState<NavMenuType>('dropdown');
	const [addError, setAddError] = useState<string | null>(null);

	const selectedMenu = menus.find((m) => m.id === selectedMenuId) ?? menus[0] ?? null;

	const handleAddTopMenu = () => {
		try {
			const next = addTopMenuItem(menus, {
				label: newLabel,
				href: newHref,
				type: newType
			});
			onChange(next);
			setNewLabel('');
			setNewHref('/');
			setAddError(null);
			const created = next[next.length - 1];
			if (created) setSelectedMenuId(created.id);
		} catch (err) {
			setAddError(err instanceof Error ? err.message : 'Unable to add menu.');
		}
	};

	const handleDeleteTopMenu = (menuId: string) => {
		const next = deleteTopMenuItem(menus, menuId);
		onChange(next);
		if (selectedMenu?.id === menuId) {
			setSelectedMenuId(next[0]?.id ?? null);
		}
	};

	return (
		<div className="grid gap-4 lg:grid-cols-[320px_1fr]">
			<Card className="content-start">
				<CardHeader>
					<CardTitle>Top-Level Menus</CardTitle>
					<CardDescription>
						Reorder, toggle visibility, or select a menu to edit its hierarchy.
					</CardDescription>
				</CardHeader>
				<CardContent className="grid gap-4">
					<div className="grid gap-2">
						{menus.map((menu, index) => (
							<TopMenuListItem
								key={menu.id}
								menu={menu}
								isSelected={selectedMenu?.id === menu.id}
								isFirst={index === 0}
								isLast={index === menus.length - 1}
								disabled={disabled}
								onSelect={() => setSelectedMenuId(menu.id)}
								onToggleVisible={() =>
									onChange(updateTopMenuItem(menus, menu.id, { visible: !menu.visible }))
								}
								onMoveUp={() => onChange(reorderTopMenuItem(menus, menu.id, 'up'))}
								onMoveDown={() => onChange(reorderTopMenuItem(menus, menu.id, 'down'))}
								onDelete={() => handleDeleteTopMenu(menu.id)}
							/>
						))}
						{menus.length === 0 ? (
							<p className="text-muted-foreground text-xs">No top-level menus yet.</p>
						) : null}
					</div>

					<div className="border-border grid gap-2.5 border-t pt-4">
						<p className="text-foreground text-xs font-semibold">Add top-level menu</p>
						<FormField
							id="new-top-menu-label"
							label="Menu label"
							value={newLabel}
							onValueChange={setNewLabel}
							placeholder="e.g. Services"
							disabled={disabled}
						/>
						<div className="grid gap-2 sm:grid-cols-2">
							<FormField
								id="new-top-menu-href"
								label="Href"
								value={newHref}
								onValueChange={setNewHref}
								placeholder="/layanan"
								disabled={disabled}
							/>
							<FormField<NavMenuType>
								id="new-top-menu-type"
								type="select"
								label="Type"
								value={newType}
								onValueChange={setNewType}
								options={MENU_TYPE_OPTIONS}
								disabled={disabled}
							/>
						</div>
						{addError ? <p className="text-destructive text-xs">{addError}</p> : null}
						<Button
							type="button"
							variant="secondary"
							disabled={disabled}
							onClick={handleAddTopMenu}
						>
							<RiAddLine />
							Add menu
						</Button>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>{selectedMenu ? `Edit: ${selectedMenu.label}` : 'Menu Inspector'}</CardTitle>
					<CardDescription>
						{selectedMenu
							? 'Configure properties, columns, sub-items, and level-3 nested links.'
							: 'Select or add a top-level menu to edit its details.'}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{selectedMenu ? (
						<SelectedMenuEditor
							key={selectedMenu.id}
							menu={selectedMenu}
							menus={menus}
							disabled={disabled}
							onChange={onChange}
						/>
					) : (
						<p className="text-muted-foreground text-sm">No menu selected.</p>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

interface TopMenuListItemProps {
	menu: NavMenuItem;
	isSelected: boolean;
	isFirst: boolean;
	isLast: boolean;
	disabled: boolean;
	onSelect: () => void;
	onToggleVisible: () => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onDelete: () => void;
}

function TopMenuListItem({
	menu,
	isSelected,
	isFirst,
	isLast,
	disabled,
	onSelect,
	onToggleVisible,
	onMoveUp,
	onMoveDown,
	onDelete
}: TopMenuListItemProps) {
	return (
		<div
			className={`border-border flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 transition-colors ${
				isSelected ? 'bg-accent/60 border-primary/40' : 'bg-card'
			}`}
		>
			<button
				type="button"
				onClick={onSelect}
				className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left"
			>
				<span
					className={`truncate text-sm font-medium ${
						menu.visible ? 'text-foreground' : 'text-muted-foreground line-through'
					}`}
				>
					{menu.label}
				</span>
				<Badge variant="outline" className="text-[10px] capitalize">
					{menu.type}
				</Badge>
			</button>
			<div className="flex shrink-0 items-center gap-0.5">
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={`Toggle visibility for ${menu.label}`}
					disabled={disabled}
					onClick={onToggleVisible}
				>
					{menu.visible ? (
						<RiEyeLine className="size-3.5" />
					) : (
						<RiEyeOffLine className="size-3.5" />
					)}
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={`Move ${menu.label} up`}
					disabled={disabled || isFirst}
					onClick={onMoveUp}
				>
					<RiArrowUpLine className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={`Move ${menu.label} down`}
					disabled={disabled || isLast}
					onClick={onMoveDown}
				>
					<RiArrowDownLine className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					className="text-destructive hover:text-destructive"
					aria-label={`Delete ${menu.label}`}
					disabled={disabled}
					onClick={onDelete}
				>
					<RiDeleteBinLine className="size-3.5" />
				</Button>
			</div>
		</div>
	);
}

interface SelectedMenuEditorProps {
	menu: NavMenuItem;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function SelectedMenuEditor({ menu, menus, disabled, onChange }: SelectedMenuEditorProps) {
	const [newSubLabel, setNewSubLabel] = useState('');
	const [newSubHref, setNewSubHref] = useState('/');
	const [newColumnTitle, setNewColumnTitle] = useState('');

	const handleAddDropdownItem = () => {
		if (!newSubLabel.trim()) return;
		onChange(addSubMenuItem(menus, menu.id, { label: newSubLabel, href: newSubHref }));
		setNewSubLabel('');
		setNewSubHref('/');
	};

	const handleAddColumn = () => {
		if (!newColumnTitle.trim()) return;
		onChange(addMegaColumn(menus, menu.id, newColumnTitle));
		setNewColumnTitle('');
	};

	return (
		<div className="grid gap-5">
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id={`menu-label-${menu.id}`}
					label="Label"
					value={menu.label}
					disabled={disabled}
					onValueChange={(label) => onChange(updateTopMenuItem(menus, menu.id, { label }))}
				/>
				<FormField
					id={`menu-href-${menu.id}`}
					label="Href"
					value={menu.href}
					disabled={disabled}
					onValueChange={(href) => onChange(updateTopMenuItem(menus, menu.id, { href }))}
				/>
			</div>

			<FormField
				id={`menu-description-${menu.id}`}
				label="Description"
				optional
				value={menu.description ?? ''}
				placeholder="Short summary for mega-menu or directory view"
				disabled={disabled}
				onValueChange={(description) =>
					onChange(updateTopMenuItem(menus, menu.id, { description: description || undefined }))
				}
			/>

			<div className="grid gap-3 sm:grid-cols-2">
				<FormField<NavMenuType>
					id={`menu-type-${menu.id}`}
					type="select"
					label="Menu type"
					value={menu.type}
					options={MENU_TYPE_OPTIONS}
					disabled={disabled}
					onValueChange={(type: NavMenuType) =>
						onChange(updateTopMenuItem(menus, menu.id, { type }))
					}
				/>
				<FormField
					id={`menu-visible-${menu.id}`}
					type="switch"
					label="Visible in public header"
					className="justify-end pb-1"
					checked={menu.visible}
					disabled={disabled}
					onCheckedChange={(visible) => onChange(updateTopMenuItem(menus, menu.id, { visible }))}
				/>
			</div>

			{menu.type === 'dropdown' ? (
				<div className="border-border grid gap-3 border-t pt-4">
					<h3 className="text-foreground text-sm font-semibold">
						Dropdown Items (Level 2 &amp; 3)
					</h3>
					<div className="grid gap-3">
						{(menu.items ?? []).map((item) => (
							<SubItemCard
								key={item.id}
								item={item}
								disabled={disabled}
								onUpdate={(patch) => onChange(updateSubMenuItem(menus, menu.id, item.id, patch))}
								onDelete={() => onChange(deleteSubMenuItem(menus, menu.id, item.id))}
								onAddChild={(child) => onChange(addNestedChildItem(menus, menu.id, item.id, child))}
								onUpdateChild={(childId, patch) =>
									onChange(updateNestedChildItem(menus, menu.id, item.id, childId, patch))
								}
								onDeleteChild={(childId) =>
									onChange(deleteNestedChildItem(menus, menu.id, item.id, childId))
								}
							/>
						))}
					</div>
					<div className="flex flex-wrap items-end gap-2">
						<FormField
							id={`new-sub-label-${menu.id}`}
							label="New sub-item label"
							value={newSubLabel}
							onValueChange={setNewSubLabel}
							placeholder="e.g. Press Releases"
							className="min-w-[160px] flex-1"
							disabled={disabled}
						/>
						<FormField
							id={`new-sub-href-${menu.id}`}
							label="Href"
							value={newSubHref}
							onValueChange={setNewSubHref}
							placeholder="/berita"
							className="w-40"
							disabled={disabled}
						/>
						<Button
							type="button"
							variant="secondary"
							disabled={disabled}
							onClick={handleAddDropdownItem}
						>
							<RiAddLine />
							Add sub-item
						</Button>
					</div>
				</div>
			) : null}

			{menu.type === 'mega' ? (
				<div className="border-border grid gap-5 border-t pt-4">
					<div className="grid gap-3">
						<h3 className="text-foreground text-sm font-semibold">
							Mega-Menu Columns (Level 2 &amp; 3)
						</h3>
						{(menu.columns ?? []).map((column) => (
							<MegaColumnCard
								key={column.id}
								menuId={menu.id}
								column={column}
								menus={menus}
								disabled={disabled}
								onChange={onChange}
							/>
						))}
						<div className="flex flex-wrap items-end gap-2">
							<FormField
								id={`new-col-title-${menu.id}`}
								label="New column title"
								value={newColumnTitle}
								onValueChange={setNewColumnTitle}
								placeholder="e.g. Public Services"
								className="min-w-[180px] flex-1"
								disabled={disabled}
							/>
							<Button
								type="button"
								variant="secondary"
								disabled={disabled}
								onClick={handleAddColumn}
							>
								<RiAddLine />
								Add column
							</Button>
						</div>
					</div>

					<SpotlightEditor
						spotlight={menu.spotlight}
						disabled={disabled}
						onChange={(nextSpotlight) =>
							onChange(updateMenuSpotlight(menus, menu.id, nextSpotlight))
						}
					/>
				</div>
			) : null}
		</div>
	);
}

interface MegaColumnCardProps {
	menuId: string;
	column: NavMegaColumn;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function MegaColumnCard({ menuId, column, menus, disabled, onChange }: MegaColumnCardProps) {
	const [title, setTitle] = useState(column.title);
	const [newItemLabel, setNewItemLabel] = useState('');
	const [newItemHref, setNewItemHref] = useState('/');

	const handleAddItem = () => {
		if (!newItemLabel.trim()) return;
		onChange(
			addMegaColumnItem(menus, menuId, column.id, { label: newItemLabel, href: newItemHref })
		);
		setNewItemLabel('');
		setNewItemHref('/');
	};

	return (
		<div className="border-border bg-muted/20 grid gap-3 rounded-lg border p-3">
			<div className="flex items-center gap-2">
				<Input
					aria-label="Column title"
					value={title}
					disabled={disabled}
					onChange={(e) => {
						const next = e.target.value;
						setTitle(next);
						if (next.trim()) {
							onChange(updateMegaColumn(menus, menuId, column.id, next));
						}
					}}
					onBlur={() => {
						if (!title.trim()) {
							setTitle(column.title);
						}
					}}
				/>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="text-destructive hover:text-destructive shrink-0"
					aria-label={`Delete column ${column.title}`}
					disabled={disabled}
					onClick={() => onChange(deleteMegaColumn(menus, menuId, column.id))}
				>
					<RiDeleteBinLine />
				</Button>
			</div>

			<div className="grid gap-2">
				{column.items.map((item) => (
					<SubItemCard
						key={item.id}
						item={item}
						disabled={disabled}
						onUpdate={(patch) =>
							onChange(updateMegaColumnItem(menus, menuId, column.id, item.id, patch))
						}
						onDelete={() => onChange(deleteMegaColumnItem(menus, menuId, column.id, item.id))}
						onAddChild={(child) =>
							onChange(addNestedChildItem(menus, menuId, item.id, child, column.id))
						}
						onUpdateChild={(childId, patch) =>
							onChange(updateNestedChildItem(menus, menuId, item.id, childId, patch, column.id))
						}
						onDeleteChild={(childId) =>
							onChange(deleteNestedChildItem(menus, menuId, item.id, childId, column.id))
						}
					/>
				))}
			</div>

			<div className="flex flex-wrap items-end gap-2">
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
	);
}

interface SubItemCardProps {
	item: NavSubItem;
	disabled: boolean;
	onUpdate: (patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description' | 'badge'>>) => void;
	onDelete: () => void;
	onAddChild: (child: { label: string; href: string }) => void;
	onUpdateChild: (childId: string, patch: { label?: string; href?: string }) => void;
	onDeleteChild: (childId: string) => void;
}

function SubItemCard({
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
		<div className="border-border bg-card grid gap-2 rounded-md border p-2.5">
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

			<div className="border-border grid gap-1.5 border-l-2 pl-3">
				{(item.children ?? []).map((child) => (
					<NestedChildRow
						key={child.id}
						child={child}
						disabled={disabled}
						onUpdate={(patch) => onUpdateChild(child.id, patch)}
						onDelete={() => onDeleteChild(child.id)}
					/>
				))}
				<div className="flex flex-wrap items-center gap-2">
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

interface SpotlightEditorProps {
	spotlight: NavMegaSpotlight | undefined;
	disabled: boolean;
	onChange: (next: NavMegaSpotlight | undefined) => void;
}

function SpotlightEditor({ spotlight, disabled, onChange }: SpotlightEditorProps) {
	if (!spotlight) {
		return (
			<div className="border-border flex items-center justify-between gap-3 rounded-lg border p-3">
				<div>
					<h3 className="text-foreground text-sm font-semibold">Spotlight Card</h3>
					<p className="text-muted-foreground text-xs">
						Optional featured card rendered inside the mega-menu panel.
					</p>
				</div>
				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={disabled}
					onClick={() =>
						onChange({
							kicker: 'Featured',
							title: 'Spotlight Title',
							description: 'Short summary for this mega-menu section.',
							ctaLabel: 'Learn more',
							href: '/'
						})
					}
				>
					<RiAddLine />
					Add spotlight
				</Button>
			</div>
		);
	}

	const patch = (next: Partial<NavMegaSpotlight>) => onChange({ ...spotlight, ...next });

	return (
		<div className="border-border grid gap-3 rounded-lg border p-3">
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-foreground text-sm font-semibold">Spotlight Card</h3>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="text-destructive hover:text-destructive"
					disabled={disabled}
					onClick={() => onChange(undefined)}
				>
					Clear spotlight
				</Button>
			</div>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id="spotlight-kicker"
					label="Kicker"
					value={spotlight.kicker}
					disabled={disabled}
					onValueChange={(kicker) => patch({ kicker })}
				/>
				<FormField
					id="spotlight-title"
					label="Title"
					value={spotlight.title}
					disabled={disabled}
					onValueChange={(title) => patch({ title })}
				/>
			</div>
			<FormField
				id="spotlight-description"
				type="textarea"
				label="Description"
				rows={2}
				value={spotlight.description}
				disabled={disabled}
				onValueChange={(description) => patch({ description })}
			/>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id="spotlight-cta"
					label="Spotlight CTA label"
					value={spotlight.ctaLabel}
					disabled={disabled}
					onValueChange={(ctaLabel) => patch({ ctaLabel })}
				/>
				<FormField
					id="spotlight-href"
					label="Spotlight CTA href"
					value={spotlight.href}
					disabled={disabled}
					onValueChange={(href) => patch({ href })}
				/>
			</div>
		</div>
	);
}
