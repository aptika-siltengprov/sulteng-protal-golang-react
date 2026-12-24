import { RiErrorWarningLine } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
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
import { PasswordFields, validateNewPassword, validatePasswordConfirmation } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	StaffApiError,
	resetStaffMemberPasswordMutationOptions,
	type StaffMemberDetail
} from './queries';

export interface ResetPasswordDialogProps {
	staff: StaffMemberDetail;
	client?: typeof defaultApiClient;
	onOpenChange: (open: boolean) => void;
	onReset: () => void;
	onSessionExpired?: () => void;
}

export function ResetPasswordDialog({
	staff,
	client = defaultApiClient,
	onOpenChange,
	onReset,
	onSessionExpired
}: ResetPasswordDialogProps) {
	const [temporaryPassword, setTemporaryPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
	const [confirmError, setConfirmError] = useState<string | undefined>(undefined);
	const [serverError, setServerError] = useState<string | null>(null);

	const resetMutation = useMutation(resetStaffMemberPasswordMutationOptions(client));

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setServerError(null);

		const nextPasswordError = validateNewPassword(temporaryPassword);
		const nextConfirmError = validatePasswordConfirmation(temporaryPassword, confirmPassword);
		if (nextPasswordError || nextConfirmError) {
			setPasswordError(nextPasswordError ?? undefined);
			setConfirmError(nextConfirmError ?? undefined);
			return;
		}

		setPasswordError(undefined);
		setConfirmError(undefined);

		try {
			await resetMutation.mutateAsync({
				id: staff.id,
				body: { temporaryPassword }
			});
			onReset();
			onOpenChange(false);
		} catch (err) {
			if (err instanceof StaffApiError && err.status === 401) {
				onSessionExpired?.();
				return;
			}
			setServerError(
				err instanceof Error ? err.message : 'Unable to reset password. Please try again.'
			);
		}
	}

	return (
		<Dialog open onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Reset password for {staff.displayName}</DialogTitle>
					<DialogDescription>
						Issue a 24-hour temporary password. Active sessions will be revoked.
						{staff.status === 'disabled'
							? ' The Staff Member remains disabled until explicitly enabled.'
							: ''}
					</DialogDescription>
				</DialogHeader>

				<form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
					{serverError ? (
						<Alert variant="destructive">
							<RiErrorWarningLine />
							<AlertDescription>{serverError}</AlertDescription>
						</Alert>
					) : null}

					<PasswordFields
						idPrefix="reset-staff-password"
						passwordLabel="Temporary password"
						confirmLabel="Confirm temporary password"
						password={temporaryPassword}
						confirmPassword={confirmPassword}
						onPasswordChange={(value) => {
							setTemporaryPassword(value);
							if (passwordError) {
								setPasswordError(undefined);
							}
						}}
						onConfirmPasswordChange={(value) => {
							setConfirmPassword(value);
							if (confirmError) {
								setConfirmError(undefined);
							}
						}}
						passwordError={passwordError}
						confirmError={confirmError}
						disabled={resetMutation.isPending}
						allowGenerate
						allowCopy
						onGenerated={() => {
							setPasswordError(undefined);
							setConfirmError(undefined);
						}}
					/>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={resetMutation.isPending}
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={resetMutation.isPending}>
							{resetMutation.isPending ? 'Resetting...' : 'Reset password'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
