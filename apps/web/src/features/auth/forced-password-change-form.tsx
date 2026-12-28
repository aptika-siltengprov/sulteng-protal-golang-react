import { RiErrorWarningFill, RiLogoutBoxRLine } from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	isTempPasswordExpired,
	validateNewPassword,
	validatePasswordConfirmation
} from './model.password';
import { PasswordFields } from './password-fields';
import {
	AuthApiError,
	authKeys,
	changePasswordMutationOptions,
	isTempPasswordExpiredError,
	logoutMutationOptions,
	resetSessionCache,
	type StaffMember
} from './queries';

export interface ForcedPasswordChangeFormProps {
	staffMember: StaffMember | null;
	expired?: boolean;
	client?: typeof defaultApiClient;
	onSuccess?: (staff: StaffMember) => void;
	onSignedOut?: () => void;
	onSessionRevoked?: () => void;
}

export function ForcedPasswordChangeForm({
	staffMember,
	expired = false,
	client = defaultApiClient,
	onSuccess,
	onSignedOut,
	onSessionRevoked
}: ForcedPasswordChangeFormProps) {
	const queryClient = useQueryClient();
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [passwordError, setPasswordError] = useState<string | undefined>();
	const [confirmError, setConfirmError] = useState<string | undefined>();
	const [expiredFromServer, setExpiredFromServer] = useState(false);

	const isExpired =
		expired || expiredFromServer || (staffMember !== null && isTempPasswordExpired(staffMember));
	const sessionDestroyed = expired && staffMember === null;

	const changeMutation = useMutation({
		...changePasswordMutationOptions(client),
		onSuccess: (updated) => {
			setNewPassword('');
			setConfirmPassword('');
			queryClient.setQueryData(authKeys.me(), updated);
			onSuccess?.(updated);
		},
		onError: async (error) => {
			if (error instanceof AuthApiError && error.status === 401) {
				await resetSessionCache(queryClient, null);
				if (isTempPasswordExpiredError(error)) {
					setExpiredFromServer(true);
					return;
				}
				onSessionRevoked?.();
			}
		}
	});

	const logoutMutation = useMutation({
		...logoutMutationOptions(client),
		onSuccess: async () => {
			await resetSessionCache(queryClient, null);
			onSignedOut?.();
		}
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const nextPasswordError = validateNewPassword(newPassword) ?? undefined;
		const nextConfirmError =
			validatePasswordConfirmation(newPassword, confirmPassword) ?? undefined;

		setPasswordError(nextPasswordError);
		setConfirmError(nextConfirmError);

		if (nextPasswordError || nextConfirmError) {
			changeMutation.reset();
			return;
		}

		changeMutation.mutate({ newPassword });
	}

	const serverError =
		changeMutation.error instanceof Error && !isExpired ? changeMutation.error.message : null;
	const logoutError = logoutMutation.error instanceof Error ? logoutMutation.error.message : null;
	const isBusy = changeMutation.isPending || logoutMutation.isPending;

	return (
		<div className="mx-auto flex w-full max-w-sm flex-col gap-6">
			<div className="flex flex-col items-center gap-2 text-center">
				<img src="/cat-logo.svg" alt="" className="size-16 dark:invert" />
				<h1 className="text-xl font-bold tracking-tight">
					{isExpired ? 'Temporary password expired' : 'Change your password'}
				</h1>
				<p className="text-muted-foreground text-sm">
					{isExpired
						? 'Your temporary password has expired. Please contact a portal administrator to issue a replacement password before signing in again.'
						: 'Replace your temporary password before accessing the staff workspace.'}
				</p>
			</div>

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningFill />
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			{logoutError ? (
				<Alert variant="destructive">
					<RiErrorWarningFill />
					<AlertDescription>{logoutError}</AlertDescription>
				</Alert>
			) : null}

			<div className="flex flex-col gap-4">
				{!isExpired ? (
					<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
						<PasswordFields
							idPrefix="forced-password"
							password={newPassword}
							confirmPassword={confirmPassword}
							onPasswordChange={(value) => {
								setNewPassword(value);
								changeMutation.reset();
								if (passwordError) {
									setPasswordError(undefined);
								}
							}}
							onConfirmPasswordChange={(value) => {
								setConfirmPassword(value);
								changeMutation.reset();
								if (confirmError) {
									setConfirmError(undefined);
								}
							}}
							passwordError={passwordError}
							confirmError={confirmError}
							disabled={isBusy}
						/>

						<Button type="submit" className="w-full" disabled={isBusy}>
							{changeMutation.isPending ? 'Updating password...' : 'Update password'}
						</Button>
					</form>
				) : null}

				<Button
					type="button"
					variant="outline"
					className="w-full"
					disabled={isBusy}
					onClick={() => {
						if (sessionDestroyed) {
							onSignedOut?.();
							return;
						}
						logoutMutation.mutate();
					}}
				>
					<RiLogoutBoxRLine data-icon="inline-start" />
					{sessionDestroyed
						? 'Back to sign in'
						: logoutMutation.isPending
							? 'Signing out...'
							: 'Sign out'}
				</Button>
			</div>
		</div>
	);
}
