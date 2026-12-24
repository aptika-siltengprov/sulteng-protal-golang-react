import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import {
	Breadcrumb,
	BreadcrumbList,
	BreadcrumbItem,
	BreadcrumbSeparator,
	BreadcrumbPage
} from '@/components/ui/breadcrumb';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { meQueryOptions } from '@/features/auth';

export const Route = createFileRoute('/admin')({
	ssr: false,
	beforeLoad: async ({ context, location }) => {
		const staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		if (!staffMember) {
			const hash = location.hash
				? location.hash.startsWith('#')
					? location.hash
					: `#${location.hash}`
				: '';
			throw redirect({
				to: '/login',
				search: { redirect: `${location.pathname}${location.searchStr}${hash}` }
			});
		}
		return { staffMember };
	},
	component: AdminLayout
});

function AdminLayout() {
	return (
		<TooltipProvider>
			<SidebarProvider>
				<AppSidebar />
				<SidebarInset id="overview" className="min-w-0">
					<header className="flex h-16 items-center gap-3 border-b px-4">
						<SidebarTrigger />
						<Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
						<Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem>Museum Portal</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbPage>Dashboard</BreadcrumbPage>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</header>
					<Outlet />
				</SidebarInset>
			</SidebarProvider>
		</TooltipProvider>
	);
}
