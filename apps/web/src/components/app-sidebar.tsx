import {
	RiBankLine,
	RiDashboardLine,
	RiExternalLinkLine,
	RiGroupLine,
	RiPulseLine,
	RiUserLine
} from '@remixicon/react';
import { Link } from '@tanstack/react-router';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
	useSidebar
} from '@/components/ui/sidebar';

export interface AppSidebarProps {
	isAdministrator?: boolean;
}

export function AppSidebar({ isAdministrator = false }: AppSidebarProps) {
	const { setOpenMobile } = useSidebar();
	const sections = [
		{ label: 'Overview', icon: RiDashboardLine, to: '/admin' as const },
		{ label: 'System status', icon: RiPulseLine, href: '#status' },
		...(isAdministrator
			? [{ label: 'User Management', icon: RiGroupLine, to: '/admin/users' as const }]
			: []),
		{ label: 'Staff profile', icon: RiUserLine, to: '/admin/profile' as const }
	];
	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							size="lg"
							render={<Link to="/admin" />}
							onClick={() => setOpenMobile(false)}
						>
							<span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
								<RiBankLine className="size-5" />
							</span>
							<span className="grid">
								<strong>Museum Portal</strong>
								<span className="text-muted-foreground text-xs">Staff workspace</span>
							</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Dashboard</SidebarGroupLabel>
					<SidebarMenu>
						{sections.map(({ label, icon: Icon, href, to }) => (
							<SidebarMenuItem key={to ?? href}>
								<SidebarMenuButton
									tooltip={label}
									render={to ? <Link to={to} /> : <a href={href} />}
									onClick={() => setOpenMobile(false)}
								>
									<Icon />
									<span>{label}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						))}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton tooltip="Public portal" render={<Link to="/" />}>
							<RiExternalLinkLine />
							<span>Public portal</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
