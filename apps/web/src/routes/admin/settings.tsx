import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import { SiteSettingsPage, siteSettingsQueryOptions } from '@/features/site-settings';
import { isAdministrator } from '@/features/staff';

export const Route = createFileRoute('/admin/settings')({
	ssr: false,
	staticData: {
		breadcrumb: 'Site Settings',
		title: 'Site Settings',
		description:
			'Manage global portal identity, official contacts, emergency hotlines, and social links.'
	},
	loader: async ({ context }) => {
		if (!isAdministrator(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(siteSettingsQueryOptions(context.apiClient));
		} catch {
			// The page displays the API error with a retry action.
		}
	},
	component: AdminSiteSettingsRoute
});

function AdminSiteSettingsRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<SiteSettingsPage
			currentStaff={staffMember}
			client={apiClient}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/settings' }
				});
			}}
		/>
	);
}
