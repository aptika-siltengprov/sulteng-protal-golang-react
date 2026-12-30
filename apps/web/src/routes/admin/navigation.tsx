import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PORTAL_GOOGLE_FONTS_URL, portalCssUrl } from '@/components/portal';
import { authKeys, isAdministrator } from '@/features/auth';
import { NavigationAdminPage, adminNavigationQueryOptions } from '@/features/navigation';
import { PortalHeader } from '@/features/portal';

export const Route = createFileRoute('/admin/navigation')({
	ssr: false,
	head: () => ({
		links: [
			{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
			{ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
			{ rel: 'stylesheet', href: PORTAL_GOOGLE_FONTS_URL },
			{ rel: 'stylesheet', href: portalCssUrl }
		]
	}),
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
			renderPreviewHeader={({ variant, cta, menus, onNavigateHref }) => (
				<PortalHeader
					activeRoute="/"
					variant={variant}
					cta={cta}
					menus={menus}
					previewMode
					onNavigateHref={onNavigateHref}
				/>
			)}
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
