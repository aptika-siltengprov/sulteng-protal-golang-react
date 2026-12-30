import { useState } from 'react';
import type { NavMenuItem, NavVariantId } from './model.nav-menu';
import type { PortalRoute } from '@/components/portal';
import { MobileNavDrawer } from './navbar/mobile-nav-drawer';
import { NavbarVariantEditorialIndex } from './navbar/navbar-variant-editorial-index';
import { NavbarVariantPriorityRail } from './navbar/navbar-variant-priority-rail';
import { useDocumentScrollProgress } from '@/components/portal';

interface PortalHeaderProps {
	activeRoute: PortalRoute;
	variant: NavVariantId;
	menus: ReadonlyArray<NavMenuItem>;
	onNavigateHref: (href: string, label?: string) => void;
	onOpenRequestPage: () => void;
	onOpenManager: () => void;
}

export function PortalHeader({
	activeRoute,
	variant,
	menus,
	onNavigateHref,
	onOpenRequestPage,
	onOpenManager
}: PortalHeaderProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const scrollProgress = useDocumentScrollProgress();

	const sharedProps = {
		menus,
		activeHref: activeRoute,
		scrollProgress,
		mobileMenuOpen,
		onToggleMobileMenu: () => setMobileMenuOpen((open) => !open),
		onNavigateHref: (href: string, label?: string) => {
			setMobileMenuOpen(false);
			onNavigateHref(href, label);
		},
		onOpenRequestPage: () => {
			setMobileMenuOpen(false);
			onOpenRequestPage();
		}
	};

	return (
		<>
			<a
				href="#portal-main-content"
				className="focus:border-portal-accent focus:bg-portal-bg focus:text-portal-fg sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
			>
				Langsung ke konten utama
			</a>

			{variant === 'priority-rail' ? (
				<NavbarVariantPriorityRail {...sharedProps} />
			) : (
				<NavbarVariantEditorialIndex {...sharedProps} />
			)}

			<MobileNavDrawer
				isOpen={mobileMenuOpen}
				menus={menus}
				activeHref={activeRoute}
				onClose={() => setMobileMenuOpen(false)}
				onNavigateHref={onNavigateHref}
				onOpenManager={onOpenManager}
			/>
		</>
	);
}
