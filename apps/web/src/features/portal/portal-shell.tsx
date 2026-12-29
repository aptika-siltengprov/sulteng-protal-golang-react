import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { resolveArticleSlugFromPath } from './model.article-blocks';
import { resolveEventSlugFromPath } from './model.events';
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
import type { PortalNavigateFn, PortalRoute } from './model.types';
import { FloatingNavbarSwitcher } from './navbar/floating-navbar-switcher';
import { MenuManagerDrawer } from './navbar/menu-manager-drawer';
import { PortalProvider, usePortal } from './portal-context';
import { PortalFooter } from './portal-footer';
import { PortalHeader } from './portal-header';
import {
	AgendaDetailModal,
	DocumentPreviewModal,
	RegulationDetailModal,
	ServiceDetailModal,
	UmkmDetailModal
} from './portal-modals';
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
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
	children: ReactNode;
}

function PortalShellInner({ children }: { children: ReactNode }) {
	const {
		activeRoute,
		textScale,
		setTextScale,
		navigate,
		openArticle,
		openEvent,
		goToRequestForm,
		activeModal,
		closeModal
	} = usePortal();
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
			openArticle(articleSlug);
			return;
		}

		const eventSlug = resolveEventSlugFromPath(pathPart);
		if (eventSlug) {
			setCustomRouteNotice(null);
			openEvent(eventSlug);
			return;
		}

		if (KNOWN_PORTAL_ROUTES.includes(pathPart as PortalRoute)) {
			setCustomRouteNotice(null);
			navigate({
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
			className="portal-theme min-h-screen bg-[#0B0B0C] text-[#F4F4F0]"
			data-text-scale={textScale}
		>
			<PortalHeader
				activeRoute={activeRoute}
				variant={navVariant}
				menus={navMenus}
				onNavigateHref={handleNavigateHref}
				onOpenRequestPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
				onOpenManager={() => setMenuManagerOpen(true)}
			/>

			<PortalTrustAlertBar
				showEmergencyBanner={activeRoute === '/'}
				textScale={textScale}
				onChangeTextScale={setTextScale}
				onOpenComplaint={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>

			<main id="portal-main-content">{children}</main>

			<PortalFooter />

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

			<ServiceDetailModal
				service={activeModal?.kind === 'service' ? activeModal.data : null}
				onClose={closeModal}
				onProceedToForm={(type) => goToRequestForm(type)}
			/>

			<RegulationDetailModal
				regulation={activeModal?.kind === 'regulation' ? activeModal.data : null}
				onClose={closeModal}
				onOpenPpidRequest={() => goToRequestForm('Permohonan Informasi PPID')}
			/>

			<AgendaDetailModal
				agenda={activeModal?.kind === 'agenda' ? activeModal.data : null}
				onClose={closeModal}
				onRegisterInterest={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<UmkmDetailModal
				product={activeModal?.kind === 'umkm' ? activeModal.data : null}
				onClose={closeModal}
				onRequestConnection={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<DocumentPreviewModal
				document={activeModal?.kind === 'document' ? activeModal.data : null}
				sectorDoc={activeModal?.kind === 'sectorDoc' ? activeModal.data : null}
				onClose={closeModal}
				onRequestOfficialCopy={() => goToRequestForm('Permohonan Informasi PPID')}
			/>
		</div>
	);
}

export function PortalShell({
	activeRoute,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	children
}: PortalShellProps) {
	return (
		<PortalProvider
			activeRoute={activeRoute}
			onNavigate={onNavigate}
			onOpenArticle={onOpenArticle}
			onOpenEvent={onOpenEvent}
		>
			<PortalShellInner>{children}</PortalShellInner>
		</PortalProvider>
	);
}
