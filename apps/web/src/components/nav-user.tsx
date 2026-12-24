import { RiArrowDownSLine, RiLogoutBoxLine, RiUserLine } from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar
} from '@/components/ui/sidebar';
import { authKeys, logoutMutationOptions } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';

export interface NavUserProps {
	user: {
		name: string;
		email: string;
		avatar?: string;
	};
	client?: typeof defaultApiClient;
	onSignedOut?: () => void;
}

function getInitials(name: string): string {
	return (
		name
			.trim()
			.split(/\s+/)
			.map((part) => part[0])
			.join('')
			.toUpperCase()
			.slice(0, 2) || 'MP'
	);
}

export function NavUser({ user, client = defaultApiClient, onSignedOut }: NavUserProps) {
	const { setOpenMobile } = useSidebar();
	const queryClient = useQueryClient();

	const logoutMutation = useMutation({
		...logoutMutationOptions(client),
		onSuccess: () => {
			queryClient.setQueryData(authKeys.me(), null);
			setOpenMobile(false);
			onSignedOut?.();
		}
	});

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								size="lg"
								className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
							/>
						}
					>
						<Avatar className="size-9 rounded-md after:rounded-md">
							{user.avatar ? (
								<AvatarImage src={user.avatar} alt={user.name} className="rounded-md" />
							) : null}
							<AvatarFallback className="rounded-md">{getInitials(user.name)}</AvatarFallback>
						</Avatar>
						<div className="grid flex-1 text-left text-sm leading-tight">
							<span className="truncate font-semibold">{user.name}</span>
							<span className="truncate text-xs">{user.email}</span>
						</div>
						<RiArrowDownSLine className="ml-auto size-4" />
					</DropdownMenuTrigger>
					<DropdownMenuContent className="min-w-56" align="start" side="bottom" sideOffset={4}>
						<DropdownMenuGroup>
							<DropdownMenuItem
								render={<Link to="/admin/profile" />}
								onClick={() => setOpenMobile(false)}
							>
								<RiUserLine aria-hidden="true" />
								Staff profile
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							variant="destructive"
							disabled={logoutMutation.isPending}
							onClick={() => logoutMutation.mutate()}
						>
							<RiLogoutBoxLine aria-hidden="true" />
							<span>{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
