import { useState } from 'react';
import { useDocumentScrollProgress, type PortalRoute } from '@/components/portal';
import type { NavCta, NavMenuItem, NavVariantId } from '@/features/navigation';
import { MobileNavDrawer } from './navbar/mobile-nav-drawer';
import { NavbarVariantEditorialIndex } from './navbar/navbar-variant-editorial-index';
import { NavbarVariantPriorityRail } from './navbar/navbar-variant-priority-rail';

interface PortalHeaderProps {
	activeRoute: PortalRoute;
	variant: NavVariantId;
	cta: NavCta;
	menus: ReadonlyArray<NavMenuItem>;
	previewMode?: boolean;
	onNavigateHref: (href: string) => void;
}

export function PortalHeader({
	activeRoute,
	variant,
	cta,
	menus,
	previewMode = false,
	onNavigateHref
}: PortalHeaderProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const documentScrollProgress = useDocumentScrollProgress();
	const scrollProgress = previewMode ? 0 : documentScrollProgress;

	const sharedProps = {
		menus,
		cta,
		activeHref: activeRoute,
		scrollProgress,
		mobileMenuOpen,
		previewMode,
		onToggleMobileMenu: () => setMobileMenuOpen((open) => !open),
		onNavigateHref: (href: string) => {
			setMobileMenuOpen(false);
			onNavigateHref(href);
		}
	};

	return (
		<>
			{!previewMode && (
				<a
					href="#portal-main-content"
					className="focus:border-portal-accent focus:bg-portal-bg focus:text-portal-fg sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
				>
					Langsung ke konten utama
				</a>
			)}

			{variant === 'priority-rail' ? (
				<NavbarVariantPriorityRail {...sharedProps} />
			) : (
				<NavbarVariantEditorialIndex {...sharedProps} />
			)}

			<MobileNavDrawer
				isOpen={mobileMenuOpen}
				menus={menus}
				activeHref={activeRoute}
				previewMode={previewMode}
				onClose={() => setMobileMenuOpen(false)}
				onNavigateHref={onNavigateHref}
			/>
		</>
	);
}
