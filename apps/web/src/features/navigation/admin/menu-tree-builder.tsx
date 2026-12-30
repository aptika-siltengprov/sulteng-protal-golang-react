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
