import { RiErrorWarningLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import type { PortalEvent } from '../queries';

export interface EventCancelDialogProps {
	target: PortalEvent | null;
	reason: string;
	isPending: boolean;
	error: string | null;
	onReasonChange: (value: string) => void;
	onClose: () => void;
	onConfirm: () => void;
}

export function EventCancelDialog({
	target,
	reason,
	isPending,
	error,
	onReasonChange,
	onClose,
	onConfirm
}: EventCancelDialogProps) {
	return (
		<Dialog
			open={target !== null}
			onOpenChange={(open) => {
				if (!open && !isPending) onClose();
			}}
		>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Cancel event</DialogTitle>
					<DialogDescription>
						Mark &ldquo;{target?.title}&rdquo; as cancelled. It will remain visible publicly with an
						optional cancellation notice.
					</DialogDescription>
				</DialogHeader>
				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine className="size-4" />
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				) : null}
				<FormField
					label="Cancellation reason"
					optional
					id="cancel-reason-input"
					value={reason}
					onValueChange={onReasonChange}
					placeholder="e.g. Weather advisory"
					disabled={isPending}
				/>
				<DialogFooter>
					<Button variant="secondary" disabled={isPending} onClick={onClose}>
						Keep event
					</Button>
					<Button variant="destructive" disabled={isPending} onClick={onConfirm}>
						{isPending ? 'Cancelling...' : 'Confirm cancel'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
