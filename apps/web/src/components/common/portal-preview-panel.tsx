import {
	RiCloseLine,
	RiComputerLine,
	RiFullscreenLine,
	RiMacbookLine,
	RiSmartphoneLine,
	RiTabletLine
} from '@remixicon/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const PREVIEW_SCREEN_PRESETS = [
	{ id: 'sm', label: 'Phone', width: 640, icon: RiSmartphoneLine },
	{ id: 'md', label: 'Tablet', width: 768, icon: RiTabletLine },
	{ id: 'lg', label: 'Laptop', width: 1024, icon: RiMacbookLine },
	{ id: 'xl', label: 'Desktop', width: 1280, icon: RiComputerLine }
] as const;

type PreviewScreenPresetId = (typeof PREVIEW_SCREEN_PRESETS)[number]['id'];
type PreviewScreenPreset = (typeof PREVIEW_SCREEN_PRESETS)[number];

interface PreviewSurfaceProps {
	activePreset: PreviewScreenPreset;
	onSelectPreset: (id: PreviewScreenPresetId) => void;
	isExpanded: boolean;
	onToggleExpand: () => void;
	children: ReactNode;
}

function PreviewSurface({
	activePreset,
	onSelectPreset,
	isExpanded,
	onToggleExpand,
	children
}: PreviewSurfaceProps) {
	const [containerWidth, setContainerWidth] = useState(0);
	const [contentHeight, setContentHeight] = useState(0);
	const viewportRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const viewportEl = viewportRef.current;
		const contentEl = contentRef.current;
		if (!viewportEl || !contentEl || typeof ResizeObserver === 'undefined') {
			return;
		}
		const updateMeasurements = () => {
			setContainerWidth(viewportEl.clientWidth);
			setContentHeight(contentEl.scrollHeight);
		};
		updateMeasurements();
		const observer = new ResizeObserver(updateMeasurements);
		observer.observe(viewportEl);
		observer.observe(contentEl);
		return () => observer.disconnect();
	}, []);

	const scale = containerWidth > 0 ? Math.min(1, containerWidth / activePreset.width) : 1;
	const isScaled = scale < 1;

	return (
		<>
			<div className="bg-background text-foreground flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
				<div className="flex items-center gap-2">
					<span className="text-xs font-semibold">Preview</span>
					<span className="text-muted-foreground text-xs tabular-nums">
						{activePreset.width}px · {Math.round(scale * 100)}%
					</span>
				</div>
				<div className="flex items-center gap-1.5">
					<div
						role="group"
						aria-label="Preview screen size"
						className="bg-muted inline-flex items-center rounded-md p-0.5"
					>
						{PREVIEW_SCREEN_PRESETS.map((preset) => {
							const isActive = preset.id === activePreset.id;
							const Icon = preset.icon;
							return (
								<Button
									key={preset.id}
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={preset.label}
									aria-pressed={isActive}
									title={`${preset.label} (${preset.width}px)`}
									onClick={() => onSelectPreset(preset.id)}
									className={cn(
										'h-6 w-7',
										isActive && 'bg-background text-foreground hover:bg-background shadow-xs'
									)}
								>
									<Icon className="size-3.5" aria-hidden="true" />
								</Button>
							);
						})}
					</div>
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={isExpanded ? 'Close expanded preview' : 'Expand preview'}
						title={isExpanded ? 'Close expanded preview' : 'Expand preview'}
						onClick={onToggleExpand}
						className="h-7 w-7"
					>
						{isExpanded ? (
							<RiCloseLine className="size-4" aria-hidden="true" />
						) : (
							<RiFullscreenLine className="size-3.5" aria-hidden="true" />
						)}
					</Button>
				</div>
			</div>

			<div ref={viewportRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
				<div
					className="mx-auto overflow-hidden"
					style={{
						width: isScaled ? Math.round(activePreset.width * scale) : '100%',
						maxWidth: activePreset.width,
						height: isScaled && contentHeight > 0 ? Math.round(contentHeight * scale) : undefined
					}}
				>
					<div
						ref={contentRef}
						className="bg-portal-bg origin-top-left"
						style={{
							width: isScaled ? activePreset.width : '100%',
							transform: isScaled ? `scale(${scale})` : undefined
						}}
					>
						{children}
					</div>
				</div>
			</div>
		</>
	);
}

export interface PortalPreviewPanelProps {
	testId?: string;
	expandedTitle: string;
	className?: string;
	children: ReactNode;
}

export function PortalPreviewPanel({
	testId,
	expandedTitle,
	className,
	children
}: PortalPreviewPanelProps) {
	const [screenPreset, setScreenPreset] = useState<PreviewScreenPresetId>('sm');
	const [isExpanded, setIsExpanded] = useState(false);

	const activePreset =
		PREVIEW_SCREEN_PRESETS.find((preset) => preset.id === screenPreset) ??
		PREVIEW_SCREEN_PRESETS[0];

	return (
		<>
			<div
				data-testid={testId}
				data-portal-preview="true"
				data-preview-preset={activePreset.id}
				className={cn(
					'portal-theme bg-portal-bg flex min-h-0 flex-col overflow-hidden rounded-lg border',
					className
				)}
			>
				{!isExpanded ? (
					<PreviewSurface
						activePreset={activePreset}
						onSelectPreset={setScreenPreset}
						isExpanded={false}
						onToggleExpand={() => setIsExpanded(true)}
					>
						{children}
					</PreviewSurface>
				) : null}
			</div>

			<Dialog open={isExpanded} onOpenChange={setIsExpanded}>
				<DialogContent
					showCloseButton={false}
					data-portal-preview="true"
					data-preview-preset={activePreset.id}
					className="portal-theme bg-portal-bg flex h-[90vh] w-[90vw] max-w-[90vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[90vw]"
				>
					<DialogTitle className="sr-only">{expandedTitle}</DialogTitle>
					<PreviewSurface
						activePreset={activePreset}
						onSelectPreset={setScreenPreset}
						isExpanded
						onToggleExpand={() => setIsExpanded(false)}
					>
						{children}
					</PreviewSurface>
				</DialogContent>
			</Dialog>
		</>
	);
}
