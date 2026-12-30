import { useState, useSyncExternalStore, type ReactNode } from 'react';
import type { PortalNavigateFn, PortalRoute } from '@/components/portal';
import { resolveArticleSlugFromPath } from '@/features/articles';
import { resolveEventSlugFromPath } from '@/features/events';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/features/site-settings';
import type { PortalTextScale } from './model';
import {
	DEFAULT_PORTAL_MENUS,
	loadSavedMenus,
	loadSavedVariant,
	NAV_MENUS_STORAGE_KEY,
	NAV_VARIANT_STORAGE_KEY,
	saveMenusToStorage,
	saveVariantToStorage,
	type NavMenuItem,
	type NavVariantId
} from './model.nav-menu';
import { FloatingNavbarSwitcher } from './navbar/floating-navbar-switcher';
import { MenuManagerDrawer } from './navbar/menu-manager-drawer';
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

const navStoreListeners = new Set<() => void>();
let cachedMenusRaw: string | null | undefined;
let cachedMenus: NavMenuItem[] = DEFAULT_PORTAL_MENUS;

function subscribeNavStore(listener: () => void) {
	navStoreListeners.add(listener);
	const handleStorage = (event: StorageEvent) => {
		if (event.key === NAV_MENUS_STORAGE_KEY || event.key === NAV_VARIANT_STORAGE_KEY) {
			cachedMenusRaw = undefined;
			listener();
		}
	};
	window.addEventListener('storage', handleStorage);
	return () => {
		navStoreListeners.delete(listener);
		window.removeEventListener('storage', handleStorage);
	};
}

function notifyNavStore() {
	for (const listener of navStoreListeners) {
		listener();
	}
}

function getMenusSnapshot(): NavMenuItem[] {
	try {
		const raw = window.localStorage.getItem(NAV_MENUS_STORAGE_KEY);
		if (raw !== cachedMenusRaw) {
			cachedMenusRaw = raw;
			cachedMenus = loadSavedMenus();
		}
	} catch {
		return DEFAULT_PORTAL_MENUS;
	}
	return cachedMenus;
}

function getServerMenusSnapshot(): NavMenuItem[] {
	return DEFAULT_PORTAL_MENUS;
}

function getServerVariantSnapshot(): NavVariantId {
	return 'priority-rail';
}

interface PortalShellProps {
	activeRoute: PortalRoute;
	siteSettings?: SiteSettings;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
	children: ReactNode;
}

export function PortalShell({
	activeRoute,
	siteSettings = DEFAULT_SITE_SETTINGS,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	children
}: PortalShellProps) {
	const [textScale, setTextScale] = useState<PortalTextScale>('normal');
	const navVariant = useSyncExternalStore(
		subscribeNavStore,
		loadSavedVariant,
		getServerVariantSnapshot
	);
	const navMenus = useSyncExternalStore(
		subscribeNavStore,
		getMenusSnapshot,
		getServerMenusSnapshot
	);
	const [menuManagerOpen, setMenuManagerOpen] = useState(false);
	const [customRouteNotice, setCustomRouteNotice] = useState<{
		label: string;
		href: string;
	} | null>(null);

	const goToComplaintForm = () => {
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: { type: 'Pengaduan Layanan Publik (SP4N)' }
		});
	};

	const handleSelectVariant = (nextVariant: NavVariantId) => {
		saveVariantToStorage(nextVariant);
		notifyNavStore();
	};

	const handleChangeNavMenus = (nextMenus: NavMenuItem[]) => {
		cachedMenusRaw = undefined;
		saveMenusToStorage(nextMenus);
		notifyNavStore();
	};

	const handleNavigateHref = (rawHref: string, label?: string) => {
		const trimmed = rawHref.trim() || '/';
		const [pathPart = '/', hashPart] = trimmed.split('#');

		const articleSlug = resolveArticleSlugFromPath(pathPart);
		if (articleSlug) {
			setCustomRouteNotice(null);
			onOpenArticle(articleSlug);
			return;
		}

		const eventSlug = resolveEventSlugFromPath(pathPart);
		if (eventSlug) {
			setCustomRouteNotice(null);
			onOpenEvent(eventSlug);
			return;
		}

		if (KNOWN_PORTAL_ROUTES.includes(pathPart as PortalRoute)) {
			setCustomRouteNotice(null);
			onNavigate({
				to: pathPart as PortalRoute,
				hash: hashPart || undefined
			});
			if (hashPart) {
				window.setTimeout(() => {
					document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
				}, 90);
			}
			return;
		}

		setCustomRouteNotice({
			label: label || trimmed,
			href: trimmed
		});
	};

	return (
		<div
			className="portal-theme bg-portal-bg text-portal-fg min-h-screen"
			data-text-scale={textScale}
		>
			<PortalHeader
				activeRoute={activeRoute}
				variant={navVariant}
				menus={navMenus}
				onNavigateHref={handleNavigateHref}
				onOpenRequestPage={goToComplaintForm}
				onOpenManager={() => setMenuManagerOpen(true)}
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

			<FloatingNavbarSwitcher
				activeVariant={navVariant}
				onSelectVariant={handleSelectVariant}
				onOpenManager={() => setMenuManagerOpen(true)}
				customRouteNotice={customRouteNotice}
				onDismissNotice={() => setCustomRouteNotice(null)}
			/>

			<MenuManagerDrawer
				isOpen={menuManagerOpen}
				menus={navMenus}
				onChangeMenus={handleChangeNavMenus}
				onClose={() => setMenuManagerOpen(false)}
			/>
		</div>
	);
}
