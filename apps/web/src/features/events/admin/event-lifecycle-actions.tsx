import {
	RiArchiveLine,
	RiCloseCircleLine,
	RiDraftLine,
	RiGlobalLine,
	RiRestartLine
} from '@remixicon/react';
import { Button } from '@/components/ui/button';
import type { EventStatusValue } from '../model';

interface EventLifecycleActionsProps {
	status: EventStatusValue;
	isArchived: boolean;
	disabled: boolean;
	onSetStatus: (status: EventStatusValue) => void;
	onToggleArchive: () => void;
}

export function EventLifecycleActions({
	status,
	isArchived,
	disabled,
	onSetStatus,
	onToggleArchive
}: EventLifecycleActionsProps) {
	return (
		<div className="flex flex-wrap items-center gap-2 border-t pt-4">
			{!isArchived ? (
				<>
					{status !== 'published' ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={disabled}
							onClick={() => onSetStatus('published')}
						>
							<RiGlobalLine className="size-4" />
							Publish
						</Button>
					) : null}
					{status !== 'cancelled' ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={disabled}
							onClick={() => onSetStatus('cancelled')}
						>
							<RiCloseCircleLine className="size-4" />
							Cancel event
						</Button>
					) : null}
					{status !== 'draft' ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={disabled}
							onClick={() => onSetStatus('draft')}
						>
							<RiDraftLine className="size-4" />
							Set draft
						</Button>
					) : null}
				</>
			) : null}
			<Button
				type="button"
				variant={isArchived ? 'outline' : 'destructive'}
				size="sm"
				disabled={disabled}
				onClick={onToggleArchive}
			>
				{isArchived ? (
					<>
						<RiRestartLine className="size-4" />
						Restore event
					</>
				) : (
					<>
						<RiArchiveLine className="size-4" />
						Archive event
					</>
				)}
			</Button>
		</div>
	);
}
