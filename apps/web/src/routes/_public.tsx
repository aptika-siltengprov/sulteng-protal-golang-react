import { createFileRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { PortalShell, portalCssUrl, resolvePortalRoute, type PortalRoute } from '@/features/portal';

const GOOGLE_FONTS_URL =
	'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

export const Route = createFileRoute('/_public')({
	head: () => ({
		links: [
			{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
			{ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
			{ rel: 'stylesheet', href: GOOGLE_FONTS_URL },
			{ rel: 'stylesheet', href: portalCssUrl }
		]
	}),
	component: PublicLayout
});

function PublicLayout() {
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const activeRoute = resolvePortalRoute(pathname);

	const handleNavigate = (route: PortalRoute) => {
		void navigate({ href: route });
		window.scrollTo({ top: 0, behavior: 'auto' });
	};

	return (
		<PortalShell activeRoute={activeRoute} onNavigate={handleNavigate}>
			<Outlet />
		</PortalShell>
	);
}
