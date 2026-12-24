import type { ReactNode } from 'react';

export function PageContent({ children }: { children: ReactNode }) {
	return <div className="mx-auto flex w-full flex-col gap-8 p-4">{children}</div>;
}
