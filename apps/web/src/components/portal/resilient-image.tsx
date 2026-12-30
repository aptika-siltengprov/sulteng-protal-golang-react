import { RiStackLine } from '@remixicon/react';
import { useState } from 'react';

interface ResilientImageProps {
	src: string;
	alt: string;
	title: string;
	className?: string;
	imgClassName?: string;
	priority?: boolean;
}

export function ResilientImage({
	src,
	alt,
	title,
	className = '',
	imgClassName = '',
	priority = false
}: ResilientImageProps) {
	const [failed, setFailed] = useState(false);

	return (
		<div className={`bg-portal-elevated relative overflow-hidden ${className}`}>
			{!failed ? (
				<img
					src={src}
					alt={alt}
					referrerPolicy="no-referrer"
					loading="eager"
					decoding={priority ? 'sync' : 'async'}
					onError={() => setFailed(true)}
					className={`h-full w-full object-cover ${imgClassName}`}
				/>
			) : (
				<div
					role="img"
					aria-label={alt}
					className="from-portal-elevated via-portal-surface to-portal-bg flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br p-6 text-center"
				>
					<RiStackLine className="text-portal-muted h-6 w-6" aria-hidden="true" />
					<span className="font-display text-portal-fg text-sm font-medium">{title}</span>
				</div>
			)}
		</div>
	);
}
