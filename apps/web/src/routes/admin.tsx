import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppHeader } from '@/components/common/app-shell/app-header';
import { PageContent } from '@/components/common/app-shell/page-content';
import { HeaderActionsProvider } from '@/components/common/app-shell/header-actions-context';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { meQueryOptions } from '@/features/auth';

export const Route = createFileRoute('/admin')({
	ssr: false,
	staticData: { breadcrumb: 'Museum Portal' },
	beforeLoad: async ({ context, location }) => {
		const staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		const hash = location.hash
			? location.hash.startsWith('#')
				? location.hash
				: `#${location.hash}`
			: '';
		const target = `${location.pathname}${location.searchStr}${hash}`;
		if (!staffMember) {
			throw redirect({
				to: '/login',
				search: { redirect: target }
			});
		}
		if (staffMember.mustChangePassword) {
			throw redirect({
				to: '/change-password',
				search: { redirect: target }
			});
		}
		return { staffMember };
	},
	component: AdminLayout
});

function AdminLayout() {
	const { staffMember } = Route.useRouteContext();
	const isAdmin = staffMember.roles.includes('administrator');

	return (
		<TooltipProvider>
			<SidebarProvider>
				<AppSidebar isAdmin={isAdmin} />
				<SidebarInset id="overview" className="min-w-0">
					<HeaderActionsProvider>
						<AppHeader />
						<PageContent>
							<Outlet />
						</PageContent>
					</HeaderActionsProvider>
				</SidebarInset>
			</SidebarProvider>
		</TooltipProvider>
	);
}
