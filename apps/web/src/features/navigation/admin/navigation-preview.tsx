import {
	RiArrowDownSLine,
	RiCloseLine,
	RiMenuLine,
	RiMoreLine,
	RiSearchLine
} from '@remixicon/react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
	computeVisibleMenus,
	estimateItemWidthPx,
	filterMenuTree,
	type NavCta,
	type NavMegaColumn,
	type NavMenuItem,
	type NavNestedChild,
	type NavSubItem,
	type NavVariantId
} from '../model';

export interface NavigationPreviewProps {
	variant: NavVariantId;
	cta: NavCta;
	menus: ReadonlyArray<NavMenuItem>;
}

const PREVIEW_RAIL_WIDTH_PX = 620;

export function NavigationPreview({ variant, cta, menus }: NavigationPreviewProps) {
	const visibleMenus = menus.filter((menu) => menu.visible);

	return (
		<Card data-testid="navigation-live-preview" data-variant={variant}>
			<CardHeader>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<CardTitle>Live Preview</CardTitle>
						<CardDescription>
							Interactive preview of your current draft (
							{variant === 'priority-rail' ? 'Priority+ Rail' : 'Editorial Master Index'}).
						</CardDescription>
					</div>
					<Badge variant="outline">
						{visibleMenus.length} visible {visibleMenus.length === 1 ? 'menu' : 'menus'}
					</Badge>
				</div>
			</CardHeader>
			<CardContent>
				{variant === 'priority-rail' ? (
					<PriorityRailPreview cta={cta} visibleMenus={visibleMenus} />
				) : (
					<EditorialIndexPreview cta={cta} visibleMenus={visibleMenus} />
				)}
			</CardContent>
		</Card>
	);
}

interface VariantPreviewProps {
	cta: NavCta;
	visibleMenus: ReadonlyArray<NavMenuItem>;
}

function PreviewCta({ cta }: { cta: NavCta }) {
	if (!cta.visible) return null;
	return (
		<span
			data-testid="preview-cta"
			className="bg-primary text-primary-foreground shrink-0 rounded-md px-3 py-1.5 text-xs font-medium"
		>
			{cta.label || 'CTA'}
		</span>
	);
}

function PriorityRailPreview({ cta, visibleMenus }: VariantPreviewProps) {
	const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
	const [overflowOpen, setOverflowOpen] = useState(false);

	const widths = visibleMenus.map(estimateItemWidthPx);
	const { visible, overflow } = computeVisibleMenus(visibleMenus, widths, PREVIEW_RAIL_WIDTH_PX);
	const activeMenu = visibleMenus.find((m) => m.id === activeMenuId) ?? null;

	return (
		<div className="border-border bg-background overflow-hidden rounded-lg border">
			<div className="border-border bg-card flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
				<div className="flex min-w-0 items-center gap-4">
					<span className="text-foreground shrink-0 text-sm font-semibold">Portal Brand</span>
					<nav aria-label="Preview navigation" className="flex flex-wrap items-center gap-1">
						{visible.map((menu) => (
							<PreviewRailItem
								key={menu.id}
								menu={menu}
								isActive={activeMenuId === menu.id}
								onSelect={() => {
									setOverflowOpen(false);
									setActiveMenuId(
										activeMenuId === menu.id || menu.type === 'link' ? null : menu.id
									);
								}}
							/>
						))}
						{overflow.length > 0 ? (
							<button
								type="button"
								onClick={() => {
									setActiveMenuId(null);
									setOverflowOpen((prev) => !prev);
								}}
								className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
									overflowOpen
										? 'bg-accent text-accent-foreground'
										: 'text-muted-foreground hover:bg-muted hover:text-foreground'
								}`}
							>
								<RiMoreLine className="size-3.5" />
								<span>More ({overflow.length})</span>
							</button>
						) : null}
					</nav>
				</div>
				<PreviewCta cta={cta} />
			</div>

			{activeMenu ? (
				<div className="bg-muted/40 border-border border-t p-4">
					<MenuDetailPreview menu={activeMenu} />
				</div>
			) : null}

			{overflowOpen && overflow.length > 0 ? (
				<div className="bg-muted/40 border-border border-t p-4">
					<p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
						Overflow Menus
					</p>
					<div className="flex flex-wrap gap-2">
						{overflow.map((menu) => (
							<PreviewOverflowItem
								key={menu.id}
								menu={menu}
								onSelect={() => {
									setOverflowOpen(false);
									if (menu.type !== 'link') {
										setActiveMenuId(menu.id);
									}
								}}
							/>
						))}
					</div>
				</div>
			) : null}

			{!activeMenu && !overflowOpen ? (
				<div className="text-muted-foreground px-4 py-3 text-xs">
					{visibleMenus.length === 0
						? 'No visible top-level menus. Add a menu or enable visibility below.'
						: 'Click any dropdown or mega-menu item above to inspect its panel structure.'}
				</div>
			) : null}
		</div>
	);
}

interface PreviewRailItemProps {
	menu: NavMenuItem;
	isActive: boolean;
	onSelect: () => void;
}

function PreviewRailItem({ menu, isActive, onSelect }: PreviewRailItemProps) {
	const hasPanel = menu.type !== 'link';
	return (
		<button
			type="button"
			onClick={onSelect}
			className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
				isActive ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-muted'
			}`}
		>
			<span>{menu.label}</span>
			{hasPanel ? <RiArrowDownSLine className="size-3.5 opacity-70" /> : null}
		</button>
	);
}

interface PreviewOverflowItemProps {
	menu: NavMenuItem;
	onSelect: () => void;
}

function PreviewOverflowItem({ menu, onSelect }: PreviewOverflowItemProps) {
	return (
		<button
			type="button"
			onClick={onSelect}
			className="border-border bg-card text-foreground hover:bg-accent rounded-md border px-2.5 py-1 text-xs font-medium"
		>
			{menu.label}
		</button>
	);
}

function EditorialIndexPreview({ cta, visibleMenus }: VariantPreviewProps) {
	const [directoryOpen, setDirectoryOpen] = useState(true);
	const [selectedMenuId, setSelectedMenuId] = useState<string | null>(visibleMenus[0]?.id ?? null);
	const [searchQuery, setSearchQuery] = useState('');

	const selectedMenu = visibleMenus.find((m) => m.id === selectedMenuId) ?? visibleMenus[0] ?? null;
	const searchHits = searchQuery.trim() ? filterMenuTree(visibleMenus, searchQuery) : [];

	return (
		<div className="border-border bg-background overflow-hidden rounded-lg border">
			<div className="border-border bg-card flex items-center justify-between gap-3 border-b px-4 py-3">
				<span className="text-foreground text-sm font-semibold">Portal Brand</span>
				<div className="flex items-center gap-2">
					<PreviewCta cta={cta} />
					<Button
						type="button"
						variant="secondary"
						size="sm"
						onClick={() => setDirectoryOpen((prev) => !prev)}
					>
						{directoryOpen ? <RiCloseLine /> : <RiMenuLine />}
						<span>{directoryOpen ? 'Close Index' : 'Directory'}</span>
					</Button>
				</div>
			</div>

			{directoryOpen ? (
				<div className="grid gap-0 md:grid-cols-[220px_1fr]">
					<div className="border-border bg-muted/30 border-b p-3 md:border-r md:border-b-0">
						<div className="relative mb-3">
							<RiSearchLine className="text-muted-foreground pointer-events-none absolute top-2 left-2.5 size-3.5" />
							<Input
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Filter menus..."
								aria-label="Filter preview directory"
								className="h-8 pl-8 text-xs"
							/>
						</div>
						<div className="grid gap-1">
							{visibleMenus.map((menu) => (
								<PreviewEditorialItem
									key={menu.id}
									menu={menu}
									isSelected={selectedMenu?.id === menu.id && !searchQuery.trim()}
									onSelect={() => {
										setSearchQuery('');
										setSelectedMenuId(menu.id);
									}}
								/>
							))}
							{visibleMenus.length === 0 ? (
								<p className="text-muted-foreground px-2 py-1 text-xs">No visible menus.</p>
							) : null}
						</div>
					</div>
					<div className="p-4">
						{searchQuery.trim() ? (
							<div className="grid gap-2">
								<p className="text-muted-foreground text-xs">
									{searchHits.length} matching {searchHits.length === 1 ? 'link' : 'links'}
								</p>
								{searchHits.map((hit) => (
									<div key={hit.id} className="border-border rounded-md border px-3 py-2">
										<div className="text-foreground text-xs font-medium">{hit.label}</div>
										<div className="text-muted-foreground text-[11px]">{hit.path}</div>
									</div>
								))}
							</div>
						) : selectedMenu ? (
							<MenuDetailPreview menu={selectedMenu} />
						) : (
							<p className="text-muted-foreground text-xs">
								Select a menu from the left index to inspect its contents.
							</p>
						)}
					</div>
				</div>
			) : (
				<div className="text-muted-foreground px-4 py-3 text-xs">
					Directory overlay is closed. Click &quot;Directory&quot; to inspect the full index.
				</div>
			)}
		</div>
	);
}

interface PreviewEditorialItemProps {
	menu: NavMenuItem;
	isSelected: boolean;
	onSelect: () => void;
}

function PreviewEditorialItem({ menu, isSelected, onSelect }: PreviewEditorialItemProps) {
	return (
		<button
			type="button"
			onClick={onSelect}
			className={`rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
				isSelected ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-muted'
			}`}
		>
			{menu.label}
		</button>
	);
}

function PreviewChildrenList({ children }: { children?: ReadonlyArray<NavNestedChild> }) {
	if (!children || children.length === 0) return null;
	return (
		<ul className="mt-1 grid gap-0.5 border-l pl-2">
			{children.map((child) => (
				<li key={child.id} className="text-muted-foreground text-[11px]">
					{child.label}
				</li>
			))}
		</ul>
	);
}

function PreviewDropdownItem({ item }: { item: NavSubItem }) {
	return (
		<div className="border-border bg-card rounded-md border p-2.5">
			<div className="flex items-center gap-1.5">
				<span className="text-foreground text-xs font-medium">{item.label}</span>
				{item.badge ? (
					<Badge variant="outline" className="px-1.5 py-0 text-[10px]">
						{item.badge}
					</Badge>
				) : null}
			</div>
			{item.description ? (
				<p className="text-muted-foreground mt-0.5 text-[11px]">{item.description}</p>
			) : null}
			<PreviewChildrenList children={item.children} />
		</div>
	);
}

function PreviewMegaColumn({ column }: { column: NavMegaColumn }) {
	return (
		<div className="grid content-start gap-1.5">
			<div className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
				{column.title}
			</div>
			{column.items.map((item) => (
				<PreviewDropdownItem key={item.id} item={item} />
			))}
		</div>
	);
}

function MenuDetailPreview({ menu }: { menu: NavMenuItem }) {
	if (menu.type === 'link') {
		return (
			<div className="grid gap-1">
				<div className="text-foreground text-sm font-semibold">{menu.label}</div>
				<div className="text-muted-foreground text-xs">{menu.href}</div>
			</div>
		);
	}

	if (menu.type === 'dropdown') {
		return (
			<div className="grid gap-2">
				<div className="text-foreground text-xs font-semibold tracking-wide uppercase">
					{menu.label}
				</div>
				<div className="grid gap-2 sm:grid-cols-2">
					{(menu.items ?? []).map((item) => (
						<PreviewDropdownItem key={item.id} item={item} />
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="grid gap-3 lg:grid-cols-[1fr_220px]">
			<div className="grid gap-3 sm:grid-cols-2">
				{(menu.columns ?? []).map((col) => (
					<PreviewMegaColumn key={col.id} column={col} />
				))}
			</div>
			{menu.spotlight ? (
				<div className="border-border bg-card grid content-start gap-1.5 rounded-md border p-3">
					<span className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
						{menu.spotlight.kicker}
					</span>
					<div className="text-foreground text-xs font-semibold">{menu.spotlight.title}</div>
					<p className="text-muted-foreground text-[11px]">{menu.spotlight.description}</p>
					<span className="text-primary mt-1 text-[11px] font-medium">
						{menu.spotlight.ctaLabel}
					</span>
				</div>
			) : null}
		</div>
	);
}
