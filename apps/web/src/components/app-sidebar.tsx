import * as React from 'react';
import { navGroupLabel, navGroups } from '@/components/nav-groups';
import { NavUser } from '@/components/nav-user';
import { SidebarNav } from '@/components/sidebar-nav';
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuSkeleton,
	SidebarRail
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient as defaultApiClient } from '@/lib/api/client';

export interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
	isAdministrator?: boolean;
	canManageTaxonomy?: boolean;
	canManageArticles?: boolean;
	canManageEvents?: boolean;
	isPending?: boolean;
	user?: {
		name: string;
		email: string;
		avatar?: string;
	};
	client?: typeof defaultApiClient;
	onSignedOut?: () => void;
}

export function AppSidebar({
	isAdministrator = false,
	canManageTaxonomy = false,
	canManageArticles = false,
	canManageEvents = false,
	isPending = false,
	user,
	client = defaultApiClient,
	onSignedOut,
	...props
}: AppSidebarProps) {
	const filteredGroups = navGroups
		.map((group) => ({
			...group,
			items: group.items.filter(
				(item) =>
					(!item.adminOnly || isAdministrator) &&
					(!item.taxonomyOnly || canManageTaxonomy) &&
					(!item.articlesOnly || canManageArticles) &&
					(!item.eventsOnly || canManageEvents)
			)
		}))
		.filter((group) => group.items.length > 0);

	const displayUser = {
		name: user?.name ?? 'Government Portal',
		email: user?.email ?? '',
		avatar: user?.avatar
	};

	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarHeader className="flex h-16 flex-col justify-center border-b py-0">
				{isPending ? (
					<div className="flex items-center gap-3 px-2">
						<Skeleton className="size-8 rounded-md" />
						<div className="flex-1 space-y-1.5">
							<Skeleton className="h-3.5 w-24" />
							<Skeleton className="h-2.5 w-32" />
						</div>
					</div>
				) : (
					<NavUser user={displayUser} client={client} onSignedOut={onSignedOut} />
				)}
			</SidebarHeader>

			{isPending ? (
				<SidebarContent>
					<SidebarGroup>
						<SidebarGroupContent>
							<SidebarMenu>
								{Array.from({ length: 5 }).map((_, i) => (
									<SidebarMenuSkeleton key={i} showIcon />
								))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				</SidebarContent>
			) : (
				<SidebarNav
					groups={filteredGroups.map((group) => ({ ...group, label: navGroupLabel(group.label) }))}
				/>
			)}

			<SidebarRail />
		</Sidebar>
	);
}
