import { RiErrorWarningLine } from '@remixicon/react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle
} from '@/components/ui/alert-dialog';
import type { TaxonomyActionKind } from './model';
import { TaxonomyApiError } from './queries';

export interface ConfirmTaxonomyActionDialogProps {
	kind: TaxonomyActionKind;
	entityLabel: 'Category' | 'Tag';
	name: string;
	onConfirm: () => Promise<void>;
	onOpenChange: (open: boolean) => void;
	onCompleted: () => void;
	onSessionExpired?: () => void;
}

const ACTION_COPY: Record<
	TaxonomyActionKind,
	{
		title: (name: string) => string;
		description: (entityLabel: 'Category' | 'Tag') => string;
		confirmLabel: string;
		pendingLabel: string;
		destructive: boolean;
	}
> = {
	archive: {
		title: (name) => `Archive ${name}?`,
		description: (entityLabel) =>
			`This removes the ${entityLabel} from new selections and public listings while preserving historical references.`,
		confirmLabel: 'Archive',
		pendingLabel: 'Archiving...',
		destructive: false
	},
	restore: {
		title: (name) => `Restore ${name}?`,
		description: (entityLabel) =>
			`This returns the ${entityLabel} to active status so it can be selected for content again.`,
		confirmLabel: 'Restore',
		pendingLabel: 'Restoring...',
		destructive: false
	},
	delete: {
		title: (name) => `Delete ${name}?`,
		description: (entityLabel) =>
			`This permanently deletes the unused ${entityLabel}. Referenced items cannot be deleted and should be archived instead.`,
		confirmLabel: 'Delete',
		pendingLabel: 'Deleting...',
		destructive: true
	}
};

export function ConfirmTaxonomyActionDialog({
	kind,
	entityLabel,
	name,
	onConfirm,
	onOpenChange,
	onCompleted,
	onSessionExpired
}: ConfirmTaxonomyActionDialogProps) {
	const [isPending, setIsPending] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [isConflictOnDelete, setIsConflictOnDelete] = useState(false);

	const copy = ACTION_COPY[kind];

	async function handleConfirm() {
		setServerError(null);
		setIsConflictOnDelete(false);
		setIsPending(true);
		try {
			await onConfirm();
			onCompleted();
			onOpenChange(false);
		} catch (err) {
			if (err instanceof TaxonomyApiError && err.status === 401) {
				onSessionExpired?.();
				return;
			}
			if (kind === 'delete' && err instanceof TaxonomyApiError && err.status === 409) {
				setIsConflictOnDelete(true);
			}
			setServerError(err instanceof Error ? err.message : 'Action failed. Please try again.');
		} finally {
			setIsPending(false);
		}
	}

	return (
		<AlertDialog open onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{copy.title(name)}</AlertDialogTitle>
					<AlertDialogDescription>{copy.description(entityLabel)}</AlertDialogDescription>
				</AlertDialogHeader>

				{serverError ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertDescription>
							<span>{serverError}</span>
							{isConflictOnDelete ? (
								<span className="mt-1 block">
									Archive this {entityLabel} instead to remove it from active selection while
									preserving existing references.
								</span>
							) : null}
						</AlertDescription>
					</Alert>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
					<AlertDialogAction
						variant={copy.destructive ? 'destructive' : 'default'}
						disabled={isPending}
						onClick={() => void handleConfirm()}
					>
						{isPending ? copy.pendingLabel : copy.confirmLabel}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
