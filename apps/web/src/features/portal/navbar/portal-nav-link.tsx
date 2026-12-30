import type { ReactNode } from 'react';
import { isExternalUrl } from '@/features/navigation';

export function isNavHrefActive(activeHref: string, href: string): boolean {
	const targetPath = href.split('#')[0]?.split('?')[0] ?? href;
	return activeHref === targetPath;
}

interface PortalNavLinkProps {
	href: string;
	className?: string;
	ariaCurrent?: 'page';
	onNavigateHref: (href: string) => void;
	children: ReactNode;
}

export function PortalNavLink({
	href,
	className,
	ariaCurrent,
	onNavigateHref,
	children
}: PortalNavLinkProps) {
	if (isExternalUrl(href)) {
		return (
			<a href={href} target="_blank" rel="noopener noreferrer" className={className}>
				{children}
			</a>
		);
	}

	return (
		<a
			href={href}
			onClick={(e) => {
				e.preventDefault();
				onNavigateHref(href);
			}}
			aria-current={ariaCurrent}
			className={className}
		>
			{children}
		</a>
	);
}
