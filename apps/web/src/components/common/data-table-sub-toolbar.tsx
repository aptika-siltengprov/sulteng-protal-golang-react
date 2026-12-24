import { RiFilterOffFill } from '@remixicon/react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface DataTableSubToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
	activeCount?: number;
	onReset?: () => void;
}

export function DataTableSubToolbar({
	activeCount = 0,
	onReset,
	children,
	className,
	...props
}: DataTableSubToolbarProps) {
	return (
		<div className={cn('flex flex-wrap items-center gap-2', className)} {...props}>
			<div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>

			{activeCount > 0 && onReset ? (
				<Button type="button" variant="ghost" size="sm" onClick={onReset}>
					<RiFilterOffFill data-icon="inline-start" />
					Reset ({activeCount})
				</Button>
			) : null}
		</div>
	);
}
