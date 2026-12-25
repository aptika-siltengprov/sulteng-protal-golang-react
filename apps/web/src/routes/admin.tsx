import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppHeader } from '@/components/common/app-shell/app-header';
import { PageContent } from '@/components/common/app-shell/page-content';
import { HeaderActionsProvider } from '@/components/common/app-shell/header-actions-context';
import { createFileRoute, Outlet, redirect, useNavigate } from '@tanstack/react-router';
import {
	authKeys,
	canManageArticles,
	canManageEvents,
	canManageTaxonomy,
	isAdministrator,
	isTempPasswordExpiredError,
	meQueryOptions,
	type StaffMember
} from '@/features/auth';

export const Route = createFileRoute('/admin')({
	ssr: false,
	staticData: { breadcrumb: 'Government Portal' },
	beforeLoad: async ({ context, location }) => {
		let staffMember: StaffMember | null;
		try {
			staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		} catch (error) {
			if (isTempPasswordExpiredError(error)) {
				context.queryClient.setQueryData(authKeys.me(), null);
				throw redirect({ to: '/login' });
			}
			throw error;
		}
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
	const { staffMember, apiClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<TooltipProvider>
			<SidebarProvider>
				<AppSidebar
					isAdministrator={isAdministrator(staffMember.roles)}
					canManageTaxonomy={canManageTaxonomy(staffMember.roles)}
					canManageArticles={canManageArticles(staffMember.roles)}
					canManageEvents={canManageEvents(staffMember.roles)}
					user={{ name: staffMember.displayName, email: staffMember.email }}
					client={apiClient}
					onSignedOut={() => void navigate({ to: '/login' })}
				/>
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
