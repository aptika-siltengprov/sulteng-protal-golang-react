import { RiArrowDownSLine, RiCheckLine, RiTimeLine } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const QUICK_PRESETS = ['08:00', '09:00', '10:00', '13:00', '15:00', '17:00'] as const;

const ITEM_HEIGHT = 32;
const VISIBLE_ROWS = 5;
const CENTER_OFFSET = Math.floor(VISIBLE_ROWS / 2) * ITEM_HEIGHT;

function parseTimeParts(value: string): { hour: string; minute: string } {
	const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
	if (!match) return { hour: '09', minute: '00' };
	const hourNum = Math.min(23, Math.max(0, Number(match[1])));
	const minNum = Math.min(59, Math.max(0, Number(match[2])));
	return {
		hour: String(hourNum).padStart(2, '0'),
		minute: String(minNum).padStart(2, '0')
	};
}

interface InfiniteScrollColumnProps {
	items: readonly string[];
	selected: string;
	label: string;
	onSelect: (value: string) => void;
}

function InfiniteScrollColumn({ items, selected, label, onSelect }: InfiniteScrollColumnProps) {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const isAdjustingRef = useRef(false);
	const tripled = [...items, ...items, ...items];
	const blockHeight = items.length * ITEM_HEIGHT;

	useEffect(() => {
		const el = containerRef.current;
		if (!el) return;
		const idx = Math.max(0, items.indexOf(selected));
		const targetTop = blockHeight + idx * ITEM_HEIGHT - CENTER_OFFSET;
		el.scrollTop = Math.max(0, targetTop);
	}, [blockHeight, items, selected]);

	function handleScroll() {
		const el = containerRef.current;
		if (!el || isAdjustingRef.current) return;

		if (el.scrollTop < blockHeight * 0.5) {
			isAdjustingRef.current = true;
			el.scrollTop += blockHeight;
			requestAnimationFrame(() => {
				isAdjustingRef.current = false;
			});
		} else if (el.scrollTop > blockHeight * 2) {
			isAdjustingRef.current = true;
			el.scrollTop -= blockHeight;
			requestAnimationFrame(() => {
				isAdjustingRef.current = false;
			});
		}
	}

	return (
		<div className="flex flex-col items-center gap-1">
			<span className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
				{label}
			</span>
			<div className="relative w-16 overflow-hidden rounded-md">
				<div
					aria-hidden="true"
					className="from-popover pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b to-transparent"
				/>
				<div
					aria-hidden="true"
					className="from-popover pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t to-transparent"
				/>
				<div
					ref={containerRef}
					onScroll={handleScroll}
					style={{ height: VISIBLE_ROWS * ITEM_HEIGHT }}
					className="[scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden"
				>
					{tripled.map((item, idx) => {
						const isSelected = item === selected;
						return (
							<button
								key={`${item}-${idx}`}
								type="button"
								onClick={() => onSelect(item)}
								style={{ height: ITEM_HEIGHT }}
								className={cn(
									'flex w-full items-center justify-center rounded-md font-mono text-sm transition-colors',
									isSelected
										? 'bg-primary text-primary-foreground font-semibold'
										: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
								)}
							>
								{item}
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
}

export interface EventTimeSelectProps {
	id: string;
	value: string;
	disabled?: boolean;
	invalid?: boolean;
	placeholder?: string;
	onChange: (nextTime: string) => void;
}

export function EventTimeSelect({
	id,
	value,
	disabled,
	invalid,
	placeholder = '--:--',
	onChange
}: EventTimeSelectProps) {
	const [open, setOpen] = useState(false);
	const { hour, minute } = parseTimeParts(value || '09:00');

	function updateTime(nextHour: string, nextMinute: string) {
		onChange(`${nextHour}:${nextMinute}`);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="outline"
						disabled={disabled}
						aria-invalid={invalid || undefined}
						className={cn(
							'w-full justify-between font-mono font-normal',
							!value && 'text-muted-foreground',
							invalid && 'border-destructive'
						)}
					/>
				}
			>
				<span className="flex items-center gap-2">
					<RiTimeLine className="text-muted-foreground size-4" />
					<span>{value || placeholder}</span>
				</span>
				<RiArrowDownSLine className="text-muted-foreground size-4" />
			</PopoverTrigger>
			<PopoverContent align="start" className="w-auto p-3">
				<div className="mb-3 flex flex-wrap gap-1.5 border-b pb-3">
					{QUICK_PRESETS.map((preset) => {
						const active = value === preset;
						return (
							<button
								key={preset}
								type="button"
								onClick={() => {
									onChange(preset);
									setOpen(false);
								}}
								className={cn(
									'rounded-md border px-2 py-1 font-mono text-xs transition-colors',
									active
										? 'border-primary bg-primary text-primary-foreground'
										: 'bg-muted/50 hover:bg-accent text-foreground'
								)}
							>
								{preset}
							</button>
						);
					})}
				</div>

				<div className="flex items-center justify-center gap-2">
					<InfiniteScrollColumn
						items={HOURS}
						selected={hour}
						label="Hour"
						onSelect={(nextHour) => updateTime(nextHour, minute)}
					/>
					<span className="text-muted-foreground pt-4 font-mono text-lg font-semibold">:</span>
					<InfiniteScrollColumn
						items={MINUTES}
						selected={minute}
						label="Min"
						onSelect={(nextMinute) => updateTime(hour, nextMinute)}
					/>
				</div>

				<div className="mt-3 flex items-center justify-between border-t pt-2.5">
					<span className="text-muted-foreground font-mono text-xs">
						{hour}:{minute} (24h)
					</span>
					<Button type="button" size="xs" onClick={() => setOpen(false)}>
						<RiCheckLine className="size-3.5" />
						Done
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
