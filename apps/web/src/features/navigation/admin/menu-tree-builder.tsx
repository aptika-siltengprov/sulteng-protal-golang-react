import {
	RiAddLine,
	RiArrowDownLine,
	RiArrowUpLine,
	RiDeleteBinLine,
	RiEditLine,
	RiEyeLine,
	RiEyeOffLine,
	RiLayoutGridLine,
	RiListUnordered
} from '@remixicon/react';
import { useState } from 'react';
import { FormField } from '@/components/common/forms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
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
	type NavMenuItem,
	type NavMenuType
} from '../model';
import { MegaColumnCard } from './mega-column-card';
import { SpotlightEditor } from './spotlight-editor';
import { SubItemCard } from './sub-item-card';

const MENU_TYPE_OPTIONS = [
	{ value: 'link', label: 'Link' },
	{ value: 'dropdown', label: 'Dropdown' },
	{ value: 'mega', label: 'Mega-menu' }
] as const;

type MenuDialogState =
	| { kind: 'add' }
	| { kind: 'edit-menu'; menuId: string }
	| { kind: 'edit-dropdown'; menuId: string }
	| { kind: 'edit-mega'; menuId: string }
	| null;

export interface MenuTreeBuilderProps {
	menus: ReadonlyArray<NavMenuItem>;
	disabled?: boolean;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

export function MenuTreeBuilder({ menus, disabled = false, onChange }: MenuTreeBuilderProps) {
	const [dialogState, setDialogState] = useState<MenuDialogState>(null);

	const activeMenu =
		dialogState && dialogState.kind !== 'add'
			? (menus.find((m) => m.id === dialogState.menuId) ?? null)
			: null;

	const closeDialog = () => setDialogState(null);

	const handleDeleteTopMenu = (menuId: string) => {
		onChange(deleteTopMenuItem(menus, menuId));
		if (dialogState && dialogState.kind !== 'add' && dialogState.menuId === menuId) {
			setDialogState(null);
		}
	};

	return (
		<>
			<Card>
				<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
					<div className="grid gap-1">
						<CardTitle>Top-Level Menus</CardTitle>
						<CardDescription>
							Reorder, toggle visibility, edit menu properties, or open dedicated editors for
							dropdown and mega-menu items.
						</CardDescription>
					</div>
					<Button
						type="button"
						variant="secondary"
						disabled={disabled}
						onClick={() => setDialogState({ kind: 'add' })}
					>
						<RiAddLine />
						Add menu
					</Button>
				</CardHeader>
				<CardContent>
					{menus.length > 0 ? (
						<div className="divide-border divide-y divide-dashed">
							{menus.map((menu, index) => (
								<TopMenuListItem
									key={menu.id}
									menu={menu}
									isFirst={index === 0}
									isLast={index === menus.length - 1}
									disabled={disabled}
									onEdit={() => setDialogState({ kind: 'edit-menu', menuId: menu.id })}
									onEditDropdown={() => setDialogState({ kind: 'edit-dropdown', menuId: menu.id })}
									onEditMega={() => setDialogState({ kind: 'edit-mega', menuId: menu.id })}
									onToggleVisible={() =>
										onChange(updateTopMenuItem(menus, menu.id, { visible: !menu.visible }))
									}
									onMoveUp={() => onChange(reorderTopMenuItem(menus, menu.id, 'up'))}
									onMoveDown={() => onChange(reorderTopMenuItem(menus, menu.id, 'down'))}
									onDelete={() => handleDeleteTopMenu(menu.id)}
								/>
							))}
						</div>
					) : (
						<p className="text-muted-foreground text-sm">No top-level menus yet.</p>
					)}
				</CardContent>
			</Card>

			<AddTopMenuDialog
				open={dialogState?.kind === 'add'}
				menus={menus}
				disabled={disabled}
				onClose={closeDialog}
				onCreate={(nextMenus) => {
					onChange(nextMenus);
					closeDialog();
				}}
			/>

			<EditTopMenuDialog
				open={dialogState?.kind === 'edit-menu' && activeMenu !== null}
				menu={dialogState?.kind === 'edit-menu' ? activeMenu : null}
				menus={menus}
				disabled={disabled}
				onClose={closeDialog}
				onChange={onChange}
			/>

			<DropdownItemsDialog
				open={dialogState?.kind === 'edit-dropdown' && activeMenu?.type === 'dropdown'}
				menu={
					dialogState?.kind === 'edit-dropdown' && activeMenu?.type === 'dropdown'
						? activeMenu
						: null
				}
				menus={menus}
				disabled={disabled}
				onClose={closeDialog}
				onChange={onChange}
			/>

			<MegaMenuDialog
				open={dialogState?.kind === 'edit-mega' && activeMenu?.type === 'mega'}
				menu={dialogState?.kind === 'edit-mega' && activeMenu?.type === 'mega' ? activeMenu : null}
				menus={menus}
				disabled={disabled}
				onClose={closeDialog}
				onChange={onChange}
			/>
		</>
	);
}

interface TopMenuListItemProps {
	menu: NavMenuItem;
	isFirst: boolean;
	isLast: boolean;
	disabled: boolean;
	onEdit: () => void;
	onEditDropdown: () => void;
	onEditMega: () => void;
	onToggleVisible: () => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onDelete: () => void;
}

function getMenuStructureSummary(menu: NavMenuItem): string | null {
	if (menu.type === 'dropdown') {
		const count = menu.items?.length ?? 0;
		return count === 1 ? '1 item' : `${count} items`;
	}
	if (menu.type === 'mega') {
		const count = menu.columns?.length ?? 0;
		return count === 1 ? '1 column' : `${count} columns`;
	}
	return null;
}

function TopMenuListItem({
	menu,
	isFirst,
	isLast,
	disabled,
	onEdit,
	onEditDropdown,
	onEditMega,
	onToggleVisible,
	onMoveUp,
	onMoveDown,
	onDelete
}: TopMenuListItemProps) {
	const summary = getMenuStructureSummary(menu);

	return (
		<div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
			<div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-2">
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
						{summary ? <span className="text-muted-foreground text-xs">{summary}</span> : null}
					</div>
					<p className="text-muted-foreground truncate text-xs">{menu.href}</p>
				</div>
			</div>

			<div className="flex shrink-0 items-center gap-0.5">
				{menu.type === 'dropdown' ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Edit dropdown items for ${menu.label}`}
						title="Edit dropdown items"
						disabled={disabled}
						onClick={onEditDropdown}
					>
						<RiListUnordered className="size-3.5" />
					</Button>
				) : null}
				{menu.type === 'mega' ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Edit mega-menu for ${menu.label}`}
						title="Edit mega-menu"
						disabled={disabled}
						onClick={onEditMega}
					>
						<RiLayoutGridLine className="size-3.5" />
					</Button>
				) : null}
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={`Edit ${menu.label}`}
					title="Edit menu"
					disabled={disabled}
					onClick={onEdit}
				>
					<RiEditLine className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={`Toggle visibility for ${menu.label}`}
					title={menu.visible ? 'Hide menu' : 'Show menu'}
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
					title="Move up"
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
					title="Move down"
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
					title="Delete menu"
					disabled={disabled}
					onClick={onDelete}
				>
					<RiDeleteBinLine className="size-3.5" />
				</Button>
			</div>
		</div>
	);
}

interface AddTopMenuDialogProps {
	open: boolean;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onClose: () => void;
	onCreate: (nextMenus: NavMenuItem[]) => void;
}

function AddTopMenuDialog({ open, menus, disabled, onClose, onCreate }: AddTopMenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={(isOpen) => (!isOpen ? onClose() : undefined)}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Add top-level menu</DialogTitle>
					<DialogDescription>Create a new navigation item for the public header.</DialogDescription>
				</DialogHeader>
				{open ? (
					<AddTopMenuForm
						menus={menus}
						disabled={disabled}
						onCancel={onClose}
						onCreate={onCreate}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}

interface AddTopMenuFormProps {
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onCancel: () => void;
	onCreate: (nextMenus: NavMenuItem[]) => void;
}

function AddTopMenuForm({ menus, disabled, onCancel, onCreate }: AddTopMenuFormProps) {
	const [label, setLabel] = useState('');
	const [href, setHref] = useState('/');
	const [type, setType] = useState<NavMenuType>('dropdown');
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		try {
			const next = addTopMenuItem(menus, { label, href, type });
			setError(null);
			onCreate(next);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to add menu.');
		}
	};

	return (
		<form onSubmit={handleSubmit} className="grid gap-4">
			<FormField
				id="new-top-menu-label"
				label="Menu label"
				value={label}
				onValueChange={setLabel}
				placeholder="e.g. Services"
				disabled={disabled}
			/>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id="new-top-menu-href"
					label="Href"
					value={href}
					onValueChange={setHref}
					placeholder="/layanan"
					disabled={disabled}
				/>
				<FormField<NavMenuType>
					id="new-top-menu-type"
					type="select"
					label="Type"
					value={type}
					onValueChange={setType}
					options={MENU_TYPE_OPTIONS}
					disabled={disabled}
				/>
			</div>
			{error ? <p className="text-destructive text-xs">{error}</p> : null}
			<DialogFooter>
				<Button type="button" variant="outline" disabled={disabled} onClick={onCancel}>
					Cancel
				</Button>
				<Button type="submit" disabled={disabled}>
					<RiAddLine />
					Create menu
				</Button>
			</DialogFooter>
		</form>
	);
}

interface EditTopMenuDialogProps {
	open: boolean;
	menu: NavMenuItem | null;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onClose: () => void;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function EditTopMenuDialog({
	open,
	menu,
	menus,
	disabled,
	onClose,
	onChange
}: EditTopMenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={(isOpen) => (!isOpen ? onClose() : undefined)}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{menu ? `Edit menu: ${menu.label}` : 'Edit menu'}</DialogTitle>
					<DialogDescription>
						Update the top-level label, link target, type, and visibility.
					</DialogDescription>
				</DialogHeader>
				{menu ? (
					<div className="grid gap-4">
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
								onChange(
									updateTopMenuItem(menus, menu.id, { description: description || undefined })
								)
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
								onCheckedChange={(visible) =>
									onChange(updateTopMenuItem(menus, menu.id, { visible }))
								}
							/>
						</div>
					</div>
				) : null}
				<DialogFooter>
					<Button type="button" onClick={onClose}>
						Done
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

interface DropdownItemsDialogProps {
	open: boolean;
	menu: NavMenuItem | null;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onClose: () => void;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function DropdownItemsDialog({
	open,
	menu,
	menus,
	disabled,
	onClose,
	onChange
}: DropdownItemsDialogProps) {
	return (
		<Dialog open={open} onOpenChange={(isOpen) => (!isOpen ? onClose() : undefined)}>
			<DialogContent className="sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>{menu ? `Dropdown items: ${menu.label}` : 'Dropdown items'}</DialogTitle>
					<DialogDescription>
						Manage level-2 dropdown items and indented level-3 child links.
					</DialogDescription>
				</DialogHeader>
				{menu ? (
					<DropdownItemsEditor
						key={menu.id}
						menu={menu}
						menus={menus}
						disabled={disabled}
						onChange={onChange}
					/>
				) : null}
				<DialogFooter>
					<Button type="button" onClick={onClose}>
						Done
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

interface StructureEditorProps {
	menu: NavMenuItem;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function DropdownItemsEditor({ menu, menus, disabled, onChange }: StructureEditorProps) {
	const [newSubLabel, setNewSubLabel] = useState('');
	const [newSubHref, setNewSubHref] = useState('/');

	const handleAddDropdownItem = () => {
		if (!newSubLabel.trim()) return;
		onChange(addSubMenuItem(menus, menu.id, { label: newSubLabel, href: newSubHref }));
		setNewSubLabel('');
		setNewSubHref('/');
	};

	return (
		<div className="grid max-h-[65vh] gap-4 overflow-y-auto pr-1">
			<div className="border-border ml-1 border-l border-dashed pl-4">
				{(menu.items ?? []).length > 0 ? (
					<div className="divide-border divide-y divide-dashed">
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
				) : (
					<p className="text-muted-foreground py-2 text-sm">No dropdown items yet.</p>
				)}
			</div>

			<div className="border-border flex flex-wrap items-end gap-2 border-t border-dashed pt-4">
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
	);
}

interface MegaMenuDialogProps {
	open: boolean;
	menu: NavMenuItem | null;
	menus: ReadonlyArray<NavMenuItem>;
	disabled: boolean;
	onClose: () => void;
	onChange: (nextMenus: NavMenuItem[]) => void;
}

function MegaMenuDialog({ open, menu, menus, disabled, onClose, onChange }: MegaMenuDialogProps) {
	return (
		<Dialog open={open} onOpenChange={(isOpen) => (!isOpen ? onClose() : undefined)}>
			<DialogContent className="sm:max-w-4xl">
				<DialogHeader>
					<DialogTitle>{menu ? `Mega-menu: ${menu.label}` : 'Mega-menu'}</DialogTitle>
					<DialogDescription>
						Configure mega-menu columns, level-2 &amp; level-3 links, and the optional spotlight
						card.
					</DialogDescription>
				</DialogHeader>
				{menu ? (
					<MegaMenuEditor
						key={menu.id}
						menu={menu}
						menus={menus}
						disabled={disabled}
						onChange={onChange}
					/>
				) : null}
				<DialogFooter>
					<Button type="button" onClick={onClose}>
						Done
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function MegaMenuEditor({ menu, menus, disabled, onChange }: StructureEditorProps) {
	const [newColumnTitle, setNewColumnTitle] = useState('');

	const handleAddColumn = () => {
		if (!newColumnTitle.trim()) return;
		onChange(addMegaColumn(menus, menu.id, newColumnTitle));
		setNewColumnTitle('');
	};

	return (
		<div className="grid max-h-[65vh] gap-5 overflow-y-auto pr-1">
			<div className="grid gap-3">
				<h3 className="text-foreground text-sm font-semibold">Columns (Level 2 &amp; 3)</h3>
				{(menu.columns ?? []).length > 0 ? (
					<div className="divide-border divide-y divide-dashed">
						{(menu.columns ?? []).map((column) => (
							<MegaColumnCard
								key={column.id}
								column={column}
								disabled={disabled}
								onUpdateTitle={(title) =>
									onChange(updateMegaColumn(menus, menu.id, column.id, title))
								}
								onDelete={() => onChange(deleteMegaColumn(menus, menu.id, column.id))}
								onAddItem={(item) => onChange(addMegaColumnItem(menus, menu.id, column.id, item))}
								onUpdateItem={(itemId, patch) =>
									onChange(updateMegaColumnItem(menus, menu.id, column.id, itemId, patch))
								}
								onDeleteItem={(itemId) =>
									onChange(deleteMegaColumnItem(menus, menu.id, column.id, itemId))
								}
								onAddChild={(parentSubId, child) =>
									onChange(addNestedChildItem(menus, menu.id, parentSubId, child, column.id))
								}
								onUpdateChild={(parentSubId, childId, patch) =>
									onChange(
										updateNestedChildItem(menus, menu.id, parentSubId, childId, patch, column.id)
									)
								}
								onDeleteChild={(parentSubId, childId) =>
									onChange(deleteNestedChildItem(menus, menu.id, parentSubId, childId, column.id))
								}
							/>
						))}
					</div>
				) : (
					<p className="text-muted-foreground text-sm">No columns yet.</p>
				)}
				<div className="border-border flex flex-wrap items-end gap-2 border-t border-dashed pt-4">
					<FormField
						id={`new-col-title-${menu.id}`}
						label="New column title"
						value={newColumnTitle}
						onValueChange={setNewColumnTitle}
						placeholder="e.g. Public Services"
						className="min-w-[180px] flex-1"
						disabled={disabled}
					/>
					<Button type="button" variant="secondary" disabled={disabled} onClick={handleAddColumn}>
						<RiAddLine />
						Add column
					</Button>
				</div>
			</div>

			<SpotlightEditor
				spotlight={menu.spotlight}
				disabled={disabled}
				onChange={(nextSpotlight) => onChange(updateMenuSpotlight(menus, menu.id, nextSpotlight))}
			/>
		</div>
	);
}
