import { RiErrorWarningLine } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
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
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	StaffApiError,
	deleteStaffMemberMutationOptions,
	disableStaffMemberMutationOptions,
	enableStaffMemberMutationOptions,
	restoreStaffMemberMutationOptions,
	type StaffMemberDetail
} from './queries';
import type { StaffActionKind } from './staff-management-page';

export interface ConfirmStaffActionDialogProps {
	kind: StaffActionKind;
	staff: StaffMemberDetail;
	client?: typeof defaultApiClient;
	onOpenChange: (open: boolean) => void;
	onCompleted: () => void;
	onSessionExpired?: () => void;
}

const ACTION_COPY: Record<
	StaffActionKind,
	{
		title: (name: string) => string;
		description: string;
		confirmLabel: string;
		pendingLabel: string;
		destructive: boolean;
	}
> = {
	disable: {
		title: (name) => `Disable ${name}?`,
		description:
			'This suspends access and revokes all active sessions until an administrator enables the Staff Member again.',
		confirmLabel: 'Disable',
		pendingLabel: 'Disabling...',
		destructive: true
	},
	enable: {
		title: (name) => `Enable ${name}?`,
		description: 'This restores access for the Staff Member using their existing Roles.',
		confirmLabel: 'Enable',
		pendingLabel: 'Enabling...',
		destructive: false
	},
	delete: {
		title: (name) => `Delete ${name}?`,
		description:
			'This removes the Staff Member from the active directory and revokes all sessions. Their identity and email remain reserved for historical attribution and restoration.',
		confirmLabel: 'Delete',
		pendingLabel: 'Deleting...',
		destructive: true
	},
	restore: {
		title: (name) => `Restore ${name}?`,
		description:
			'This returns the Staff Member to the Users tab in the Disabled state with their previous Roles. An administrator must reset their password before enabling access.',
		confirmLabel: 'Restore',
		pendingLabel: 'Restoring...',
		destructive: false
	}
};

export function ConfirmStaffActionDialog({
	kind,
	staff,
	client = defaultApiClient,
	onOpenChange,
	onCompleted,
	onSessionExpired
}: ConfirmStaffActionDialogProps) {
	const [serverError, setServerError] = useState<string | null>(null);

	const disableMutation = useMutation(disableStaffMemberMutationOptions(client));
	const enableMutation = useMutation(enableStaffMemberMutationOptions(client));
	const deleteMutation = useMutation(deleteStaffMemberMutationOptions(client));
	const restoreMutation = useMutation(restoreStaffMemberMutationOptions(client));

	const isPending =
		disableMutation.isPending ||
		enableMutation.isPending ||
		deleteMutation.isPending ||
		restoreMutation.isPending;

	const copy = ACTION_COPY[kind];

	async function handleConfirm() {
		setServerError(null);
		try {
			if (kind === 'disable') {
				await disableMutation.mutateAsync(staff.id);
			} else if (kind === 'enable') {
				await enableMutation.mutateAsync(staff.id);
			} else if (kind === 'delete') {
				await deleteMutation.mutateAsync(staff.id);
			} else {
				await restoreMutation.mutateAsync(staff.id);
			}
			onCompleted();
			onOpenChange(false);
		} catch (err) {
			if (err instanceof StaffApiError && err.status === 401) {
				onSessionExpired?.();
				return;
			}
			setServerError(err instanceof Error ? err.message : 'Action failed. Please try again.');
		}
	}

	return (
		<AlertDialog open onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{copy.title(staff.displayName)}</AlertDialogTitle>
					<AlertDialogDescription>{copy.description}</AlertDialogDescription>
				</AlertDialogHeader>

				{serverError ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertDescription>{serverError}</AlertDescription>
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
