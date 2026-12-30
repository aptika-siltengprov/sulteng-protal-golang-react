import { useRef, type ReactNode } from 'react';
import { useInViewOnce } from './use-scroll-motion';

interface RevealProps {
	children: ReactNode;
	className?: string;
	delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
	const ref = useRef<HTMLDivElement>(null);
	const visible = useInViewOnce(ref, 0.1);

	return (
		<div
			ref={ref}
			data-visible={visible ? 'true' : 'false'}
			style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
			className={`reveal-block ${className}`}
		>
			{children}
		</div>
	);
}
