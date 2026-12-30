import { useEffect, type ReactNode } from 'react';

interface PortalModalFrameProps {
	open: boolean;
	onClose: () => void;
	titleId: string;
	maxWidthClassName?: string;
	backdropClassName?: string;
	children: ReactNode;
}

export function PortalModalFrame({
	open,
	onClose,
	titleId,
	maxWidthClassName = 'max-w-3xl',
	backdropClassName = 'bg-black/80',
	children
}: PortalModalFrameProps) {
	useEffect(() => {
		if (!open) return;
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div
			className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm sm:p-6 ${backdropClassName}`}
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
		>
			<div
				className={`bg-portal-bg text-portal-fg max-h-[90vh] w-full overflow-y-auto border border-white/15 shadow-2xl ${maxWidthClassName}`}
			>
				{children}
			</div>
		</div>
	);
}
