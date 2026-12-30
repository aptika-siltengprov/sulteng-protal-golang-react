import {
	RiAddLine,
	RiArrowDownLine,
	RiArrowUpLine,
	RiDeleteBinLine,
	RiEyeLine,
	RiEyeOffLine
} from '@remixicon/react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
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
	type NavSubItem
} from '../model';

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
						<div className="grid gap-1.5">
							<Label htmlFor="new-top-menu-label">Menu label</Label>
							<Input
								id="new-top-menu-label"
								value={newLabel}
								onChange={(e) => setNewLabel(e.target.value)}
								placeholder="e.g. Services"
								disabled={disabled}
							/>
						</div>
						<div className="grid gap-2 sm:grid-cols-2">
							<div className="grid gap-1.5">
								<Label htmlFor="new-top-menu-href">Href</Label>
								<Input
									id="new-top-menu-href"
									value={newHref}
									onChange={(e) => setNewHref(e.target.value)}
									placeholder="/layanan"
									disabled={disabled}
								/>
							</div>
							<div className="grid gap-1.5">
								<Label htmlFor="new-top-menu-type">Type</Label>
								<Select
									value={newType}
									onValueChange={(value) => setNewType(value as NavMenuType)}
									disabled={disabled}
								>
									<SelectTrigger id="new-top-menu-type">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="link">Link</SelectItem>
										<SelectItem value="dropdown">Dropdown</SelectItem>
										<SelectItem value="mega">Mega-menu</SelectItem>
									</SelectContent>
								</Select>
							</div>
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
					size="icon"
					className="size-7"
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
					size="icon"
					className="size-7"
					aria-label={`Move ${menu.label} up`}
					disabled={disabled || isFirst}
					onClick={onMoveUp}
				>
					<RiArrowUpLine className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="size-7"
					aria-label={`Move ${menu.label} down`}
					disabled={disabled || isLast}
					onClick={onMoveDown}
				>
					<RiArrowDownLine className="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="text-destructive hover:text-destructive size-7"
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
				<div className="grid gap-1.5">
					<Label htmlFor={`menu-label-${menu.id}`}>Label</Label>
					<Input
						id={`menu-label-${menu.id}`}
						value={menu.label}
						disabled={disabled}
						onChange={(e) => onChange(updateTopMenuItem(menus, menu.id, { label: e.target.value }))}
					/>
				</div>
				<div className="grid gap-1.5">
					<Label htmlFor={`menu-href-${menu.id}`}>Href</Label>
					<Input
						id={`menu-href-${menu.id}`}
						value={menu.href}
						disabled={disabled}
						onChange={(e) => onChange(updateTopMenuItem(menus, menu.id, { href: e.target.value }))}
					/>
				</div>
			</div>

			<div className="grid gap-3 sm:grid-cols-2">
				<div className="grid gap-1.5">
					<Label htmlFor={`menu-type-${menu.id}`}>Menu type</Label>
					<Select
						value={menu.type}
						disabled={disabled}
						onValueChange={(value) =>
							onChange(updateTopMenuItem(menus, menu.id, { type: value as NavMenuType }))
						}
					>
						<SelectTrigger id={`menu-type-${menu.id}`}>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="link">Link</SelectItem>
							<SelectItem value="dropdown">Dropdown</SelectItem>
							<SelectItem value="mega">Mega-menu</SelectItem>
						</SelectContent>
					</Select>
				</div>
				<div className="flex items-end gap-2 pb-1">
					<Switch
						id={`menu-visible-${menu.id}`}
						checked={menu.visible}
						disabled={disabled}
						onCheckedChange={(checked) =>
							onChange(updateTopMenuItem(menus, menu.id, { visible: checked }))
						}
					/>
					<Label htmlFor={`menu-visible-${menu.id}`}>Visible in public header</Label>
				</div>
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
						<div className="grid min-w-[160px] flex-1 gap-1.5">
							<Label htmlFor={`new-sub-label-${menu.id}`}>New sub-item label</Label>
							<Input
								id={`new-sub-label-${menu.id}`}
								value={newSubLabel}
								onChange={(e) => setNewSubLabel(e.target.value)}
								placeholder="e.g. Press Releases"
								disabled={disabled}
							/>
						</div>
						<div className="grid w-40 gap-1.5">
							<Label htmlFor={`new-sub-href-${menu.id}`}>Href</Label>
							<Input
								id={`new-sub-href-${menu.id}`}
								value={newSubHref}
								onChange={(e) => setNewSubHref(e.target.value)}
								placeholder="/berita"
								disabled={disabled}
							/>
						</div>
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
							<div className="grid min-w-[180px] flex-1 gap-1.5">
								<Label htmlFor={`new-col-title-${menu.id}`}>New column title</Label>
								<Input
									id={`new-col-title-${menu.id}`}
									value={newColumnTitle}
									onChange={(e) => setNewColumnTitle(e.target.value)}
									placeholder="e.g. Public Services"
									disabled={disabled}
								/>
							</div>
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
					value={column.title}
					disabled={disabled}
					onChange={(e) => {
						if (!e.target.value.trim()) return;
						onChange(updateMegaColumn(menus, menuId, column.id, e.target.value));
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
	onUpdate: (patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description'>>) => void;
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
					className="text-destructive hover:text-destructive size-8 shrink-0"
					aria-label={`Delete sub-item ${item.label}`}
					disabled={disabled}
					onClick={onDelete}
				>
					<RiDeleteBinLine className="size-3.5" />
				</Button>
			</div>

			<div className="border-border grid gap-1.5 border-l-2 pl-3">
				{(item.children ?? []).map((child) => (
					<div key={child.id} className="flex flex-wrap items-center gap-2">
						<Input
							aria-label="Child link label"
							value={child.label}
							disabled={disabled}
							onChange={(e) => onUpdateChild(child.id, { label: e.target.value })}
							className="h-8 min-w-[120px] flex-1 text-xs"
						/>
						<Input
							aria-label="Child link href"
							value={child.href}
							disabled={disabled}
							onChange={(e) => onUpdateChild(child.id, { href: e.target.value })}
							className="h-8 w-32 text-xs"
						/>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="text-destructive hover:text-destructive size-7 shrink-0"
							aria-label={`Delete child ${child.label}`}
							disabled={disabled}
							onClick={() => onDeleteChild(child.id)}
						>
							<RiDeleteBinLine className="size-3.5" />
						</Button>
					</div>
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
						className="h-8 text-xs"
						disabled={disabled}
						onClick={handleAddChild}
					>
						<RiAddLine className="size-3.5" />
						Add child
					</Button>
				</div>
			</div>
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
				<div className="grid gap-1.5">
					<Label htmlFor="spotlight-kicker">Kicker</Label>
					<Input
						id="spotlight-kicker"
						value={spotlight.kicker}
						disabled={disabled}
						onChange={(e) => patch({ kicker: e.target.value })}
					/>
				</div>
				<div className="grid gap-1.5">
					<Label htmlFor="spotlight-title">Title</Label>
					<Input
						id="spotlight-title"
						value={spotlight.title}
						disabled={disabled}
						onChange={(e) => patch({ title: e.target.value })}
					/>
				</div>
			</div>
			<div className="grid gap-1.5">
				<Label htmlFor="spotlight-description">Description</Label>
				<Textarea
					id="spotlight-description"
					rows={2}
					value={spotlight.description}
					disabled={disabled}
					onChange={(e) => patch({ description: e.target.value })}
				/>
			</div>
			<div className="grid gap-3 sm:grid-cols-2">
				<div className="grid gap-1.5">
					<Label htmlFor="spotlight-cta">Spotlight CTA label</Label>
					<Input
						id="spotlight-cta"
						value={spotlight.ctaLabel}
						disabled={disabled}
						onChange={(e) => patch({ ctaLabel: e.target.value })}
					/>
				</div>
				<div className="grid gap-1.5">
					<Label htmlFor="spotlight-href">Spotlight CTA href</Label>
					<Input
						id="spotlight-href"
						value={spotlight.href}
						disabled={disabled}
						onChange={(e) => patch({ href: e.target.value })}
					/>
				</div>
			</div>
		</div>
	);
}
