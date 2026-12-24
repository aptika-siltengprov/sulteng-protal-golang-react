import { RiArrowDownSLine, RiCloseLine, RiSearchLine } from '@remixicon/react';
import * as React from 'react';
import type { FilterPillSize } from '@/components/common/filters/filter-pill';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface SearchFilterPillProps {
	value: string;
	onChange: (value: string) => void;
	label?: string;
	emptyLabel?: string;
	placeholder?: string;
	size?: FilterPillSize;
	disabled?: boolean;
	className?: string;
	align?: 'start' | 'center' | 'end';
}

export function SearchFilterPill({
	value,
	onChange,
	label = 'Search',
	emptyLabel = 'All',
	placeholder = 'Search...',
	size = 'default',
	disabled = false,
	className,
	align = 'start'
}: SearchFilterPillProps) {
	const [open, setOpen] = React.useState(false);
	const inputRef = React.useRef<HTMLInputElement>(null);
	const hasValue = value.trim().length > 0;

	const sizeClasses =
		size === 'sm' ? 'h-7 px-2.5 py-0.5 text-[11px] gap-1' : 'h-8 px-3 py-1 text-xs gap-1.5';

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				disabled={disabled}
				render={
					<button
						type="button"
						disabled={disabled}
						aria-label={label}
						className={cn(
							'inline-flex shrink-0 cursor-pointer items-center rounded-md border font-medium transition-colors select-none',
							'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
							'disabled:pointer-events-none disabled:opacity-50',
							sizeClasses,
							hasValue
								? 'bg-accent text-accent-foreground border-border font-semibold'
								: 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground border-border',
							className
						)}
					/>
				}
			>
				<RiSearchLine
					className={cn(
						'size-3.5 shrink-0',
						hasValue ? 'text-accent-foreground' : 'text-muted-foreground'
					)}
					aria-hidden="true"
				/>
				<span
					className={cn(
						'font-normal',
						hasValue ? 'text-accent-foreground/80' : 'text-muted-foreground'
					)}
				>
					{label}:
				</span>
				<span
					className={cn(
						'max-w-[24ch] truncate',
						hasValue && 'text-accent-foreground font-semibold'
					)}
				>
					{hasValue ? value : emptyLabel}
				</span>
				{hasValue ? (
					<span
						role="button"
						tabIndex={0}
						aria-label="Clear search"
						onClick={(e) => {
							e.stopPropagation();
							onChange('');
						}}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								e.stopPropagation();
								onChange('');
							}
						}}
						className="text-muted-foreground hover:bg-muted hover:text-foreground -mr-1 inline-flex size-4 items-center justify-center rounded-full"
					>
						<RiCloseLine className="size-3" aria-hidden="true" />
					</span>
				) : (
					<RiArrowDownSLine className="text-muted-foreground size-3 shrink-0" aria-hidden="true" />
				)}
			</PopoverTrigger>
			<PopoverContent align={align} initialFocus={inputRef} className="w-72 gap-2 p-3">
				<div className="flex items-center justify-between">
					<span className="text-foreground text-xs font-semibold">{label}</span>
					<span className="text-muted-foreground font-mono text-[10px]">Enter or Esc</span>
				</div>
				<div className="relative flex items-center">
					<RiSearchLine
						className="text-muted-foreground pointer-events-none absolute left-2.5 size-3.5"
						aria-hidden="true"
					/>
					<Input
						ref={inputRef}
						value={value}
						onChange={(e) => onChange(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === 'Escape') {
								setOpen(false);
							}
						}}
						placeholder={placeholder}
						className="h-9 pr-8 pl-8 text-xs"
						aria-label={placeholder}
					/>
					{hasValue ? (
						<button
							type="button"
							aria-label="Clear keywords"
							onClick={() => {
								onChange('');
								inputRef.current?.focus();
							}}
							className="text-muted-foreground hover:text-foreground absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded"
						>
							<RiCloseLine className="size-3.5" aria-hidden="true" />
						</button>
					) : null}
				</div>
			</PopoverContent>
		</Popover>
	);
}
