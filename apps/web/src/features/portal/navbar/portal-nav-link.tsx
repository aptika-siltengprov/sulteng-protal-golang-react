import type { ReactNode } from 'react';
import { isExternalUrl } from '@/features/navigation';

interface PortalNavLinkProps {
	href: string;
	label?: string;
	className?: string;
	ariaCurrent?: 'page';
	onNavigateHref: (href: string, label?: string) => void;
	children: ReactNode;
}

export function PortalNavLink({
	href,
	label,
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
				onNavigateHref(href, label);
			}}
			aria-current={ariaCurrent}
			className={className}
		>
			{children}
		</a>
	);
}
