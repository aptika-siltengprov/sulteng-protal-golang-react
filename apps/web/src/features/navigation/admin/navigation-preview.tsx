import {
	RiComputerLine,
	RiFullscreenLine,
	RiLinksLine,
	RiSmartphoneLine,
	RiTabletLine,
	RiTvLine
} from '@remixicon/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import type { NavCta, NavMenuItem, NavVariantId } from '../model';

export interface NavigationPreviewHeaderProps {
	variant: NavVariantId;
	cta: NavCta;
	menus: ReadonlyArray<NavMenuItem>;
	onNavigateHref: (href: string) => void;
}

export interface NavigationPreviewProps {
	variant: NavVariantId;
	cta: NavCta;
	menus: ReadonlyArray<NavMenuItem>;
	renderHeader: (props: NavigationPreviewHeaderProps) => ReactNode;
}

const PREVIEW_VIEWPORTS = [
	{ id: 'mobile', label: 'Mobile', width: 390, icon: RiSmartphoneLine },
	{ id: 'tablet', label: 'Tablet', width: 768, icon: RiTabletLine },
	{ id: 'desktop', label: 'Desktop', width: 1280, icon: RiComputerLine },
	{ id: 'large', label: 'Large', width: 1440, icon: RiTvLine }
] as const;

type ViewportId = (typeof PREVIEW_VIEWPORTS)[number]['id'];

const INLINE_PREVIEW_HEIGHT_PX = 520;
const FULLSCREEN_PREVIEW_HEIGHT_PX = 680;

export function NavigationPreview({ variant, cta, menus, renderHeader }: NavigationPreviewProps) {
	const [viewportId, setViewportId] = useState<ViewportId>('desktop');
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [lastClickedHref, setLastClickedHref] = useState<string | null>(null);

	const visibleMenus = menus.filter((menu) => menu.visible);
	const activeViewport =
		PREVIEW_VIEWPORTS.find((vp) => vp.id === viewportId) ?? PREVIEW_VIEWPORTS[2];

	const headerProps: NavigationPreviewHeaderProps = {
		variant,
		cta,
		menus,
		onNavigateHref: (href) => setLastClickedHref(href)
	};

	return (
		<>
			<Card data-testid="navigation-live-preview" data-variant={variant}>
				<CardHeader>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div>
							<CardTitle>Live Preview</CardTitle>
							<CardDescription>
								Exact public portal header preview (
								{variant === 'priority-rail' ? 'Priority+ Rail' : 'Editorial Master Index'}).
							</CardDescription>
						</div>
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="outline">
								{visibleMenus.length} visible {visibleMenus.length === 1 ? 'menu' : 'menus'}
							</Badge>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => setIsFullscreen(true)}
							>
								<RiFullscreenLine />
								Expand
							</Button>
						</div>
					</div>
				</CardHeader>
				<CardContent className="grid gap-3">
					<ViewportToolbar
						activeViewport={activeViewport}
						viewportId={viewportId}
						onSelectViewport={setViewportId}
					/>
					<PreviewFrame
						viewportWidth={activeViewport.width}
						frameHeight={INLINE_PREVIEW_HEIGHT_PX}
						lastClickedHref={lastClickedHref}
						onClearLastHref={() => setLastClickedHref(null)}
					>
						{renderHeader(headerProps)}
					</PreviewFrame>
				</CardContent>
			</Card>

			<Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
				<DialogContent className="flex max-h-[94vh] w-[min(96vw,1520px)] max-w-[min(96vw,1520px)] flex-col gap-4 overflow-hidden sm:max-w-[min(96vw,1520px)]">
					<DialogHeader>
						<DialogTitle>Live Preview — Fullscreen</DialogTitle>
						<DialogDescription>
							Previewing {variant === 'priority-rail' ? 'Priority+ Rail' : 'Editorial Master Index'}{' '}
							at {activeViewport.label} ({activeViewport.width}px).
						</DialogDescription>
					</DialogHeader>
					<ViewportToolbar
						activeViewport={activeViewport}
						viewportId={viewportId}
						onSelectViewport={setViewportId}
					/>
					<div className="min-h-0 flex-1 overflow-auto">
						<PreviewFrame
							viewportWidth={activeViewport.width}
							frameHeight={FULLSCREEN_PREVIEW_HEIGHT_PX}
							lastClickedHref={lastClickedHref}
							onClearLastHref={() => setLastClickedHref(null)}
						>
							{renderHeader(headerProps)}
						</PreviewFrame>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}

interface ViewportToolbarProps {
	viewportId: ViewportId;
	activeViewport: (typeof PREVIEW_VIEWPORTS)[number];
	onSelectViewport: (id: ViewportId) => void;
}

function ViewportToolbar({ viewportId, activeViewport, onSelectViewport }: ViewportToolbarProps) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<div
				role="group"
				aria-label="Preview viewport size"
				className="bg-muted inline-flex flex-wrap items-center gap-1 rounded-md p-1"
			>
				{PREVIEW_VIEWPORTS.map((vp) => {
					const Icon = vp.icon;
					const isActive = viewportId === vp.id;
					return (
						<button
							key={vp.id}
							type="button"
							aria-pressed={isActive}
							onClick={() => onSelectViewport(vp.id)}
							className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors ${
								isActive
									? 'bg-background text-foreground shadow-xs'
									: 'text-muted-foreground hover:text-foreground'
							}`}
						>
							<Icon className="size-3.5" aria-hidden="true" />
							<span>{vp.label}</span>
						</button>
					);
				})}
			</div>
			<span className="text-muted-foreground font-mono text-xs tabular-nums">
				{activeViewport.width}px
			</span>
		</div>
	);
}

interface PreviewFrameProps {
	viewportWidth: number;
	frameHeight: number;
	lastClickedHref: string | null;
	onClearLastHref: () => void;
	children: ReactNode;
}

function PreviewFrame({
	viewportWidth,
	frameHeight,
	lastClickedHref,
	onClearLastHref,
	children
}: PreviewFrameProps) {
	const outerRef = useRef<HTMLDivElement>(null);
	const [containerWidth, setContainerWidth] = useState(0);

	useEffect(() => {
		const el = outerRef.current;
		if (!el || typeof ResizeObserver === 'undefined') return;

		const update = () => {
			if (el.clientWidth > 0) {
				setContainerWidth(el.clientWidth);
			}
		};
		update();

		const observer = new ResizeObserver(update);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const scale =
		containerWidth > 0 && containerWidth < viewportWidth ? containerWidth / viewportWidth : 1;
	const scalePercent = Math.round(scale * 100);
	const scaledHeight = Math.round(frameHeight * scale);
	const scaledWidth = Math.round(viewportWidth * scale);

	return (
		<div className="grid gap-2">
			<div className="flex items-center justify-end">
				<Badge variant="secondary" data-testid="preview-scale-badge" className="tabular-nums">
					{scalePercent}%
				</Badge>
			</div>

			<div
				ref={outerRef}
				className="bg-muted/40 border-border flex w-full justify-center overflow-hidden rounded-lg border p-0"
			>
				<div
					className="relative shrink-0"
					style={{
						width: scaledWidth,
						height: scaledHeight
					}}
				>
					<div
						data-testid="navigation-preview-viewport"
						data-portal-preview="true"
						data-viewport-width={viewportWidth}
						className="portal-theme @container relative flex flex-col overflow-hidden"
						style={{
							width: viewportWidth,
							height: frameHeight,
							transform: scale < 1 ? `scale(${scale})` : undefined,
							transformOrigin: 'top left'
						}}
					>
						{children}

						<div className="relative z-0 flex flex-1 flex-col items-center justify-center gap-3 border-t border-white/5 px-6 text-center">
							<p className="font-mono text-[11px] tracking-widest text-white/40 uppercase">
								Public portal content area
							</p>
							<p className="max-w-md text-xs text-white/30">
								Interact with the navigation bar above to test dropdowns, mega-menus, the editorial
								index, and mobile drawer at {viewportWidth}px.
							</p>
							{lastClickedHref ? (
								<div
									data-testid="preview-last-href"
									className="mt-2 inline-flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white/80"
								>
									<RiLinksLine className="size-3.5 shrink-0" aria-hidden="true" />
									<span>Would navigate to {lastClickedHref}</span>
									<button
										type="button"
										onClick={onClearLastHref}
										className="ml-1 cursor-pointer text-white/50 hover:text-white"
										aria-label="Clear preview link indicator"
									>
										×
									</button>
								</div>
							) : null}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
