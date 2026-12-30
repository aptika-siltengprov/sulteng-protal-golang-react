import { RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react';
import { Button } from '@/components/ui/button';

export interface ListItemActionsProps {
	itemLabel: string;
	index: number;
	total: number;
	disabled?: boolean;
	disableRemove?: boolean;
	onMove: (direction: -1 | 1) => void;
	onRemove: () => void;
}

export function ListItemActions({
	itemLabel,
	index,
	total,
	disabled,
	disableRemove,
	onMove,
	onRemove
}: ListItemActionsProps) {
	return (
		<div className="flex items-center gap-1">
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				aria-label={`Move ${itemLabel} ${index + 1} up`}
				disabled={disabled || index === 0}
				onClick={() => onMove(-1)}
			>
				<RiArrowUpLine />
			</Button>
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				aria-label={`Move ${itemLabel} ${index + 1} down`}
				disabled={disabled || index === total - 1}
				onClick={() => onMove(1)}
			>
				<RiArrowDownLine />
			</Button>
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				aria-label={`Remove ${itemLabel} ${index + 1}`}
				disabled={disabled || disableRemove}
				onClick={onRemove}
			>
				<RiDeleteBinLine />
			</Button>
		</div>
	);
}
