import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, isAdministrator } from '@/features/auth';
import { NavigationAdminPage, adminNavigationQueryOptions } from '@/features/navigation';

export const Route = createFileRoute('/admin/navigation')({
	ssr: false,
	staticData: {
		breadcrumb: 'Portal Navigation',
		title: 'Portal Navigation',
		description:
			'Configure the public header navigation mode, primary call-to-action, and menu hierarchy.'
	},
	loader: async ({ context }) => {
		if (!isAdministrator(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(adminNavigationQueryOptions(context.apiClient));
		} catch {
			// The page displays the API error with a retry action.
		}
	},
	component: AdminNavigationRoute
});

function AdminNavigationRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<NavigationAdminPage
			currentStaff={staffMember}
			client={apiClient}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/navigation' }
				});
			}}
		/>
	);
}
