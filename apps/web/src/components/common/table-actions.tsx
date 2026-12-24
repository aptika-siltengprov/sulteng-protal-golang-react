import { RiMoreLine } from '@remixicon/react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export type TableActionVariant = 'default' | 'danger';

export interface TableAction<T> {
	key: string;
	label: string;
	icon: React.ReactNode | React.ComponentType<{ className?: string }>;
	onClick?: (row: T, event: React.MouseEvent) => void;
	variant?: TableActionVariant;
	disabled?: boolean | ((row: T) => boolean);
	hidden?: boolean | ((row: T) => boolean);
}

export interface TableActionsProps<T> {
	actions: TableAction<T>[];
	row: T;
	mode?: 'normal' | 'fixed';
	maxVisible?: number;
	className?: string;
	moreLabel?: string;
	touchFallback?: 'always-show' | 'more-only';
}

function subscribeTouchDevice(callback: () => void) {
	if (typeof window === 'undefined' || !window.matchMedia) return () => {};
	const mq = window.matchMedia('(hover: none)');
	mq.addEventListener?.('change', callback);
	return () => mq.removeEventListener?.('change', callback);
}

function getTouchDeviceSnapshot() {
	if (typeof window === 'undefined' || !window.matchMedia) return false;
	return window.matchMedia('(hover: none)').matches;
}

function getTouchDeviceServerSnapshot() {
	return false;
}

function useIsTouchDevice() {
	return React.useSyncExternalStore(
		subscribeTouchDevice,
		getTouchDeviceSnapshot,
		getTouchDeviceServerSnapshot
	);
}

function ActionIcon({
	icon,
	className
}: {
	icon: React.ReactNode | React.ComponentType<{ className?: string }>;
	className?: string;
}) {
	if (React.isValidElement(icon)) {
		return (
			<span
				className={cn(
					'inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
					className
				)}
			>
				{icon}
			</span>
		);
	}
	if (typeof icon === 'function') {
		const Component = icon;
		return <Component className={cn('size-4 shrink-0', className)} />;
	}
	return null;
}

export function TableActions<T>({
	actions,
	row,
	mode = 'normal',
	maxVisible = 3,
	className,
	moreLabel = 'More actions',
	touchFallback = 'always-show'
}: TableActionsProps<T>) {
	const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
	const isTouch = useIsTouchDevice();
	const isFixed = mode === 'fixed';

	const visibleActions = React.useMemo(() => {
		return actions.filter((action) => {
			if (typeof action.hidden === 'function') {
				return !action.hidden(row);
			}
			return !action.hidden;
		});
	}, [actions, row]);

	if (visibleActions.length === 0) {
		return null;
	}

	const effectiveMaxVisible = isTouch && touchFallback === 'more-only' ? 0 : maxVisible;
	const primaryActions = visibleActions.slice(0, effectiveMaxVisible);
	const overflowActions = visibleActions.slice(effectiveMaxVisible);

	const handleActionClick = (action: TableAction<T>, event: React.MouseEvent) => {
		event.stopPropagation();
		action.onClick?.(row, event);
	};

	return (
		<div
			data-slot="table-actions"
			data-mode={mode}
			data-state={isDropdownOpen ? 'open' : 'closed'}
			className={cn(
				'flex items-center gap-1',
				isFixed
					? [
							'absolute top-0 right-0 bottom-0 z-20',
							'pr-2 pl-8 sm:pl-12',
							'pointer-events-none opacity-0',
							'-translate-x-1 transition-[opacity,transform] duration-200 ease-in-out',
							'group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100',
							'group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100',
							isDropdownOpen && 'pointer-events-auto translate-x-0 opacity-100'
						]
					: 'justify-end',
				className
			)}
			style={
				isFixed
					? {
							background:
								'linear-gradient(to right, transparent 0%, var(--row-bg) 40%, var(--row-bg) 100%)'
						}
					: undefined
			}
		>
			<TooltipProvider delay={150}>
				{primaryActions.map((action) => {
					const isDisabled =
						typeof action.disabled === 'function' ? action.disabled(row) : Boolean(action.disabled);
					const isDanger = action.variant === 'danger';

					return (
						<Tooltip key={action.key}>
							<TooltipTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										aria-label={action.label}
										disabled={isDisabled}
										className={cn(
											'transition-colors',
											isDanger
												? 'text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive focus-visible:ring-destructive/30'
												: 'text-muted-foreground hover:bg-muted hover:text-foreground'
										)}
										onClick={(e) => handleActionClick(action, e)}
									/>
								}
							>
								<ActionIcon icon={action.icon} />
								<span className="sr-only">{action.label}</span>
							</TooltipTrigger>
							<TooltipContent side="top">{action.label}</TooltipContent>
						</Tooltip>
					);
				})}

				{overflowActions.length > 0 ? (
					<DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
						<Tooltip>
							<TooltipTrigger
								render={
									<DropdownMenuTrigger
										render={
											<Button
												type="button"
												variant="ghost"
												size="icon-sm"
												aria-label={moreLabel}
												className="text-muted-foreground hover:bg-muted hover:text-foreground"
												onClick={(e) => e.stopPropagation()}
											/>
										}
									/>
								}
							>
								<RiMoreLine className="size-4 shrink-0" />
								<span className="sr-only">{moreLabel}</span>
							</TooltipTrigger>
							{!isDropdownOpen ? <TooltipContent side="top">{moreLabel}</TooltipContent> : null}
						</Tooltip>

						<DropdownMenuContent align="end" className="w-44">
							<DropdownMenuGroup>
								{overflowActions.map((action) => {
									const isDisabled =
										typeof action.disabled === 'function'
											? action.disabled(row)
											: Boolean(action.disabled);
									const isDanger = action.variant === 'danger';

									return (
										<DropdownMenuItem
											key={action.key}
											disabled={isDisabled}
											variant={isDanger ? 'destructive' : 'default'}
											onClick={(e) => handleActionClick(action, e)}
										>
											<ActionIcon icon={action.icon} />
											<span>{action.label}</span>
										</DropdownMenuItem>
									);
								})}
							</DropdownMenuGroup>
						</DropdownMenuContent>
					</DropdownMenu>
				) : null}
			</TooltipProvider>
		</div>
	);
}
