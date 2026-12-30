import { createFileRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useCallback } from 'react';
import { portalCssUrl, type PortalNavigateFn } from '@/components/portal';
import { DEFAULT_PORTAL_NAVIGATION, publicNavigationQueryOptions } from '@/features/navigation';
import { PortalShell, resolvePortalRoute } from '@/features/portal';
import { DEFAULT_SITE_SETTINGS, siteSettingsQueryOptions } from '@/features/site-settings';

const GOOGLE_FONTS_URL =
	'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

export const Route = createFileRoute('/_public')({
	loader: async ({ context }) => {
		const [siteSettings, navigation] = await Promise.all([
			context.queryClient
				.fetchQuery({
					...siteSettingsQueryOptions(context.apiClient),
					staleTime: 0
				})
				.catch(() => DEFAULT_SITE_SETTINGS),
			context.queryClient
				.ensureQueryData({
					...publicNavigationQueryOptions(context.apiClient),
					staleTime: 0
				})
				.catch(() => DEFAULT_PORTAL_NAVIGATION)
		]);
		return { siteSettings, navigation };
	},
	head: ({ loaderData }) => ({
		meta: loaderData?.siteSettings.portalName
			? [{ title: loaderData.siteSettings.portalName }]
			: [],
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
	const { siteSettings, navigation } = Route.useLoaderData();
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const activeRoute = resolvePortalRoute(pathname);

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: {
						...(target.search?.type ? { type: target.search.type } : {}),
						...(target.search?.doc ? { doc: target.search.doc } : {})
					},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/layanan') {
				void navigate({
					to: '/layanan',
					search: target.search?.service ? { service: target.search.service } : {},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/transparansi') {
				void navigate({
					to: '/transparansi',
					search: {
						...(target.search?.reg ? { reg: target.search.reg } : {}),
						...(target.search?.sector ? { sector: target.search.sector } : {}),
						...(target.search?.umkm ? { umkm: target.search.umkm } : {})
					},
					hash: target.hash
				});
				return;
			}
			if (target.to === '/media') {
				void navigate({
					to: '/media',
					search: {
						...(target.search?.video ? { video: target.search.video } : {}),
						...(target.search?.photo ? { photo: target.search.photo } : {})
					},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleId: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleId } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	return (
		<PortalShell
			activeRoute={activeRoute}
			siteSettings={siteSettings}
			navigation={navigation}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		>
			<Outlet />
		</PortalShell>
	);
}
