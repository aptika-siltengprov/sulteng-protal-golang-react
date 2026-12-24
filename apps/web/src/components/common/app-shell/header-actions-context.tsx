import React, { createContext, useContext, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

interface HeaderActionsContextType {
	target: HTMLDivElement | null;
	setTarget: (node: HTMLDivElement | null) => void;
}

const HeaderActionsContext = createContext<HeaderActionsContextType | null>(null);

export function HeaderActionsProvider({ children }: { children: React.ReactNode }) {
	const [target, setTarget] = useState<HTMLDivElement | null>(null);
	const value = useMemo(() => ({ target, setTarget }), [target]);

	return <HeaderActionsContext.Provider value={value}>{children}</HeaderActionsContext.Provider>;
}

export function HeaderActionsSlot(props: React.HTMLAttributes<HTMLDivElement>) {
	const ctx = useContext(HeaderActionsContext);
	return <div ref={ctx?.setTarget} {...props} />;
}

export function HeaderActions({ children }: { children: React.ReactNode }) {
	const ctx = useContext(HeaderActionsContext);
	if (!ctx?.target) return null;
	return createPortal(children, ctx.target);
}
