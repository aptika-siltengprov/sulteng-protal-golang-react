import { useState, type ReactNode } from 'react';
import type { PortalNavigateFn, PortalNavigateTarget, PortalRoute } from '@/components/portal';
import { resolveArticleSlugFromPath } from '@/features/articles';
import { resolveEventSlugFromPath } from '@/features/events';
import {
	DEFAULT_PORTAL_NAVIGATION,
	isExternalUrl,
	type PublicPortalNavigation
} from '@/features/navigation';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/features/site-settings';
import type { PortalTextScale } from './model';
import { PortalFooter } from './portal-footer';
import { PortalHeader } from './portal-header';
import { PortalTrustAlertBar } from './portal-trust-alert-bar';

const KNOWN_PORTAL_ROUTES: ReadonlyArray<PortalRoute> = [
	'/',
	'/profil',
	'/layanan',
	'/berita',
	'/acara',
	'/media',
	'/transparansi',
	'/ppid'
];

const ALLOWED_SEARCH_KEYS: ReadonlySet<keyof NonNullable<PortalNavigateTarget['search']>> = new Set(
	['type', 'video', 'photo', 'service', 'reg', 'sector', 'umkm', 'doc']
);

function parseKnownSearchParams(
	queryPart: string
): { allKnown: true; search: NonNullable<PortalNavigateTarget['search']> } | { allKnown: false } {
	const params = new URLSearchParams(queryPart);
	const search: NonNullable<PortalNavigateTarget['search']> = {};
	for (const [key, value] of params.entries()) {
		if (!ALLOWED_SEARCH_KEYS.has(key as keyof NonNullable<PortalNavigateTarget['search']>)) {
			return { allKnown: false };
		}
		search[key as keyof NonNullable<PortalNavigateTarget['search']>] = value;
	}
	return { allKnown: true, search };
}

function isSafeRelativePath(href: string): boolean {
	return href.startsWith('/') && !href.startsWith('//');
}

interface PortalShellProps {
	activeRoute: PortalRoute;
	siteSettings?: SiteSettings;
	navigation?: PublicPortalNavigation;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
	children: ReactNode;
}

export function PortalShell({
	activeRoute,
	siteSettings = DEFAULT_SITE_SETTINGS,
	navigation = DEFAULT_PORTAL_NAVIGATION,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	children
}: PortalShellProps) {
	const [textScale, setTextScale] = useState<PortalTextScale>('normal');

	const goToComplaintForm = () => {
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: { type: 'Pengaduan Layanan Publik (SP4N)' }
		});
	};

	const handleNavigateHref = (rawHref: string) => {
		const trimmed = rawHref.trim() || '/';
		if (isExternalUrl(trimmed)) {
			window.open(trimmed, '_blank', 'noopener,noreferrer');
			return;
		}

		const [pathAndQuery = '/', hashPart] = trimmed.split('#');
		const [pathPart = '/', queryPart] = pathAndQuery.split('?');

		const articleSlug = resolveArticleSlugFromPath(pathPart);
		if (articleSlug) {
			onOpenArticle(articleSlug);
			return;
		}

		const eventSlug = resolveEventSlugFromPath(pathPart);
		if (eventSlug) {
			onOpenEvent(eventSlug);
			return;
		}

		if (KNOWN_PORTAL_ROUTES.includes(pathPart as PortalRoute)) {
			if (queryPart) {
				const parsed = parseKnownSearchParams(queryPart);
				if (!parsed.allKnown) {
					if (isSafeRelativePath(trimmed)) {
						window.location.assign(trimmed);
					}
					return;
				}
				onNavigate({
					to: pathPart as PortalRoute,
					hash: hashPart || undefined,
					search: parsed.search
				});
			} else {
				onNavigate({
					to: pathPart as PortalRoute,
					hash: hashPart || undefined
				});
			}
			if (hashPart) {
				window.setTimeout(() => {
					document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
				}, 90);
			}
			return;
		}

		if (isSafeRelativePath(trimmed)) {
			window.location.assign(trimmed);
		}
	};

	return (
		<div
			className="portal-theme bg-portal-bg text-portal-fg @container min-h-screen"
			data-text-scale={textScale}
		>
			<PortalHeader
				activeRoute={activeRoute}
				variant={navigation.variant}
				cta={navigation.cta}
				menus={navigation.menus}
				onNavigateHref={handleNavigateHref}
			/>

			<PortalTrustAlertBar
				showEmergencyBanner={activeRoute === '/'}
				siteSettings={siteSettings}
				textScale={textScale}
				onChangeTextScale={setTextScale}
				onOpenComplaint={goToComplaintForm}
			/>

			<main id="portal-main-content">{children}</main>

			<PortalFooter siteSettings={siteSettings} />
		</div>
	);
}
