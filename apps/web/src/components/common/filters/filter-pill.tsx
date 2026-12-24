import { RiArrowDownSLine, RiCheckLine, RiCloseLine, RiFilter3Line } from '@remixicon/react';
import * as React from 'react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export type FilterPillSize = 'default' | 'sm';

export interface FacetedOption {
	label: string;
	value: string;
	count?: number;
	icon?: React.ReactNode;
}

export interface FacetedFilterPillProps {
	label: string;
	value?: string;
	displayValue?: string;
	placeholder?: string;
	options: FacetedOption[];
	onSelect: (value: string | undefined) => void;
	onRemove?: () => void;
	icon?: React.ReactNode;
	size?: FilterPillSize;
	disabled?: boolean;
	className?: string;
	align?: 'start' | 'center' | 'end';
}

export function FacetedFilterPill({
	label,
	value,
	displayValue,
	placeholder = 'All',
	options,
	onSelect,
	onRemove,
	icon,
	size = 'default',
	disabled = false,
	className,
	align = 'start'
}: FacetedFilterPillProps) {
	const isSelected = Boolean(value);
	const selectedOption = options.find((opt) => opt.value === value);
	const currentText = displayValue ?? selectedOption?.label ?? (isSelected ? value : placeholder);
	const renderedIcon = icon !== undefined ? icon : <RiFilter3Line className="size-3.5" />;

	const sizeClasses =
		size === 'sm' ? 'h-7 px-2.5 py-0.5 text-[11px] gap-1' : 'h-8 px-3 py-1 text-xs gap-1.5';

	return (
		<div className={cn('inline-flex shrink-0 items-center', className)}>
			<DropdownMenu>
				<DropdownMenuTrigger
					disabled={disabled}
					render={
						<button
							type="button"
							aria-label={`Filter by ${label}`}
							className={cn(
								'inline-flex shrink-0 cursor-pointer items-center rounded-md border font-medium transition-colors select-none',
								'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
								'disabled:pointer-events-none disabled:opacity-50',
								sizeClasses,
								isSelected
									? 'bg-accent text-accent-foreground border-border font-semibold'
									: 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground border-border'
							)}
						/>
					}
				>
					{renderedIcon ? (
						<span
							className={cn(
								'shrink-0 [&>svg]:size-3.5',
								isSelected ? 'text-accent-foreground' : 'text-muted-foreground'
							)}
						>
							{renderedIcon}
						</span>
					) : null}
					<span
						className={cn(
							'font-normal',
							isSelected ? 'text-accent-foreground/80' : 'text-muted-foreground'
						)}
					>
						{label}:
					</span>
					<span className={cn('truncate', isSelected && 'text-accent-foreground font-semibold')}>
						{currentText}
					</span>
					<RiArrowDownSLine className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
				</DropdownMenuTrigger>

				<DropdownMenuContent align={align} className="w-48">
					<DropdownMenuGroup>
						<DropdownMenuLabel>Filter by {label}</DropdownMenuLabel>
						<DropdownMenuSeparator />

						<DropdownMenuItem
							onClick={() => onSelect(undefined)}
							className="flex cursor-pointer items-center justify-between"
						>
							<span>{placeholder}</span>
							{!isSelected ? <RiCheckLine className="text-primary size-3.5" /> : null}
						</DropdownMenuItem>

						{options.map((option) => {
							const active = option.value === value;
							return (
								<DropdownMenuItem
									key={option.value}
									onClick={() => onSelect(option.value)}
									className="flex cursor-pointer items-center justify-between"
								>
									<div className="flex items-center gap-2 truncate">
										{option.icon ? (
											<span className="shrink-0 [&>svg]:size-3.5">{option.icon}</span>
										) : null}
										<span className="truncate">{option.label}</span>
									</div>
									<div className="flex shrink-0 items-center gap-1.5">
										{option.count !== undefined ? (
											<span className="text-muted-foreground font-mono text-[10px]">
												({option.count})
											</span>
										) : null}
										{active ? <RiCheckLine className="text-primary size-3.5" /> : null}
									</div>
								</DropdownMenuItem>
							);
						})}

						{isSelected && onRemove ? (
							<>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									variant="destructive"
									onClick={onRemove}
									className="cursor-pointer text-xs"
								>
									<RiCloseLine className="size-3.5" />
									Clear filter
								</DropdownMenuItem>
							</>
						) : null}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
