import type { ReactNode } from 'react';

export function PageContent({ children }: { children: ReactNode }) {
	return (
		<div className="mx-auto flex w-full flex-1 flex-col gap-8 bg-[oklch(0.98_0_0)] p-4 dark:bg-[oklch(0.205_0_0)]">
			{children}
		</div>
	);
}
