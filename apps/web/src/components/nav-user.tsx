import {
	RiArrowDownSLine,
	RiErrorWarningFill,
	RiLogoutBoxLine,
	RiUserLine
} from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { UserAvatar } from '@/components/common/user-avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { logoutMutationOptions, resetSessionCache } from '@/features/auth';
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

export function NavUser({ user, client = defaultApiClient, onSignedOut }: NavUserProps) {
	const { setOpenMobile } = useSidebar();
	const queryClient = useQueryClient();
	const [menuOpen, setMenuOpen] = useState(false);

	const logoutMutation = useMutation({
		...logoutMutationOptions(client),
		onSuccess: async () => {
			await resetSessionCache(queryClient, null);
			setMenuOpen(false);
			setOpenMobile(false);
			onSignedOut?.();
		},
		onError: () => {
			setMenuOpen(true);
		}
	});

	const logoutError = logoutMutation.error instanceof Error ? logoutMutation.error.message : null;

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								size="lg"
								className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
							/>
						}
					>
						<UserAvatar name={user.name} src={user.avatar} className="size-9" />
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
						{logoutError ? (
							<div className="px-2 py-1.5">
								<Alert variant="destructive">
									<RiErrorWarningFill />
									<AlertDescription>{logoutError}</AlertDescription>
								</Alert>
							</div>
						) : null}
						<DropdownMenuItem
							variant="destructive"
							disabled={logoutMutation.isPending}
							onClick={(event) => {
								event.preventDefault();
								logoutMutation.mutate();
							}}
						>
							<RiLogoutBoxLine aria-hidden="true" />
							<span>
								{logoutMutation.isPending
									? 'Signing out...'
									: logoutError
										? 'Retry sign out'
										: 'Sign out'}
							</span>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
