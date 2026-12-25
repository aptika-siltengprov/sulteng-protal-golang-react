import { RiArrowRightSLine, RiArrowRightUpLine } from '@remixicon/react';
import { Link, useLocation } from '@tanstack/react-router';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
	useSidebar
} from '@/components/ui/sidebar';

export interface NavItem {
	title: string;
	url: string;
	icon: React.ComponentType<{ className?: string }>;
	badge?: string | number;
	external?: boolean;
	disabled?: boolean;
	adminOnly?: boolean;
	taxonomyOnly?: boolean;
	articlesOnly?: boolean;
	eventsOnly?: boolean;
	isActive?: boolean;
	items?: NavItem[];
}

export interface NavGroup {
	label: string;
	items: NavItem[];
}

function renderLink(item: NavItem, onNavigate: () => void) {
	if (item.external) {
		return <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={onNavigate} />;
	}
	return <Link to={item.url} onClick={onNavigate} />;
}

function NavItemRenderer({ item }: { item: NavItem }) {
	const { pathname } = useLocation();
	const { state, isMobile, setOpenMobile } = useSidebar();
	const hasChildren = Boolean(item.items && item.items.length > 0);
	const closeMobile = () => setOpenMobile(false);

	const isActive =
		item.isActive ??
		(hasChildren
			? pathname === item.url || pathname.startsWith(`${item.url}/`)
			: pathname === item.url);

	if (hasChildren) {
		if (state === 'collapsed' && !isMobile) {
			return (
				<SidebarMenuItem>
					<DropdownMenu>
						<DropdownMenuTrigger
							render={<SidebarMenuButton isActive={isActive} tooltip={item.title} />}
						>
							<item.icon className="size-4" />
							<span>{item.title}</span>
							<RiArrowRightSLine className="ml-auto size-4" />
						</DropdownMenuTrigger>
						<DropdownMenuContent side="right" align="start" sideOffset={8} className="min-w-48">
							<DropdownMenuGroup>
								<DropdownMenuLabel>{item.title}</DropdownMenuLabel>
								<DropdownMenuSeparator />
								{item.items?.map((child) => (
									<DropdownMenuItem
										key={child.url}
										disabled={child.disabled}
										className={
											pathname === child.url ? 'bg-accent text-accent-foreground' : undefined
										}
										render={child.disabled ? undefined : renderLink(child, closeMobile)}
									>
										<span>{child.title}</span>
										{child.external ? (
											<RiArrowRightUpLine className="ml-auto size-3 opacity-50" />
										) : null}
									</DropdownMenuItem>
								))}
							</DropdownMenuGroup>
						</DropdownMenuContent>
					</DropdownMenu>
				</SidebarMenuItem>
			);
		}

		return (
			<Collapsible defaultOpen={isActive} className="group/collapsible">
				<SidebarMenuItem>
					{/* Omit tooltip here because Base UI CollapsibleTrigger + TooltipTrigger composition hangs. */}
					<CollapsibleTrigger render={<SidebarMenuButton isActive={isActive} />}>
						<item.icon className="size-4" />
						<span>{item.title}</span>
						<RiArrowRightSLine className="ml-auto size-4 transition-transform group-data-open/collapsible:rotate-90" />
					</CollapsibleTrigger>

					<CollapsibleContent>
						<SidebarMenuSub>
							{item.items?.map((child) => (
								<SidebarMenuSubItem key={child.url}>
									{child.disabled ? (
										<SidebarMenuSubButton aria-disabled="true" className="opacity-50">
											<span>{child.title}</span>
										</SidebarMenuSubButton>
									) : (
										<SidebarMenuSubButton
											isActive={pathname === child.url}
											render={renderLink(child, closeMobile)}
										>
											<span>{child.title}</span>
											{child.external ? (
												<RiArrowRightUpLine className="ml-auto size-3 opacity-50" />
											) : null}
										</SidebarMenuSubButton>
									)}
								</SidebarMenuSubItem>
							))}
						</SidebarMenuSub>
					</CollapsibleContent>
				</SidebarMenuItem>
			</Collapsible>
		);
	}

	return (
		<SidebarMenuItem>
			{item.disabled ? (
				<SidebarMenuButton disabled tooltip={item.title}>
					<item.icon className="size-4" />
					<span>{item.title}</span>
				</SidebarMenuButton>
			) : (
				<SidebarMenuButton
					isActive={isActive}
					tooltip={item.title}
					render={renderLink(item, closeMobile)}
				>
					<item.icon className="size-4" />
					<span>{item.title}</span>
					{item.external ? <RiArrowRightUpLine className="ml-auto size-3.5 opacity-50" /> : null}
				</SidebarMenuButton>
			)}

			{item.badge !== undefined ? (
				<SidebarMenuBadge>
					{typeof item.badge === 'number' ? (
						item.badge
					) : (
						<Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
							{item.badge}
						</Badge>
					)}
				</SidebarMenuBadge>
			) : null}
		</SidebarMenuItem>
	);
}

export function SidebarNav({ groups }: { groups: NavGroup[] }) {
	return (
		<SidebarContent>
			{groups.map((group) => (
				<SidebarGroup key={group.label}>
					<SidebarGroupLabel>{group.label}</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{group.items.map((item) => (
								<NavItemRenderer key={item.url} item={item} />
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			))}
		</SidebarContent>
	);
}
