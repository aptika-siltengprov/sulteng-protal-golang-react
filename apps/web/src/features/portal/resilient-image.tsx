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
		<div className={`relative overflow-hidden bg-[#131316] ${className}`}>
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
					className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#16161B] via-[#101014] to-[#0B0B0C] p-6 text-center"
				>
					<RiStackLine className="h-6 w-6 text-[#8E8E95]" aria-hidden="true" />
					<span className="font-display text-sm font-medium text-[#F4F4F0]">{title}</span>
				</div>
			)}
		</div>
	);
}
