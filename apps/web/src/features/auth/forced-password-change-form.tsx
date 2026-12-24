import { RiErrorWarningFill, RiLogoutBoxRLine } from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { StaffMember } from './model';
import {
	evaluatePassword,
	isTempPasswordExpired,
	validatePasswordConfirmation
} from './model.password';
import { PasswordFields } from './password-fields';
import {
	AuthApiError,
	authKeys,
	changePasswordMutationOptions,
	logoutMutationOptions
} from './queries';

export interface ForcedPasswordChangeFormProps {
	staffMember: StaffMember;
	client?: typeof defaultApiClient;
	onSuccess?: (staff: StaffMember) => void;
	onSignedOut?: () => void;
	onSessionRevoked?: () => void;
}

export function ForcedPasswordChangeForm({
	staffMember,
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

	const isExpired = expiredFromServer || isTempPasswordExpired(staffMember);

	const changeMutation = useMutation({
		...changePasswordMutationOptions(client),
		onSuccess: (updated) => {
			setNewPassword('');
			setConfirmPassword('');
			queryClient.setQueryData(authKeys.me(), updated);
			onSuccess?.(updated);
		},
		onError: (error) => {
			if (error instanceof AuthApiError && error.status === 401) {
				if (/expired/i.test(error.message)) {
					setExpiredFromServer(true);
					return;
				}
				queryClient.setQueryData(authKeys.me(), null);
				onSessionRevoked?.();
			}
		}
	});

	const logoutMutation = useMutation({
		...logoutMutationOptions(client),
		onSuccess: () => {
			queryClient.setQueryData(authKeys.me(), null);
			onSignedOut?.();
		}
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const evaluation = evaluatePassword(newPassword);
		const nextPasswordError = evaluation.meetsPolicy
			? undefined
			: 'Choose a password that meets all requirements.';
		const nextConfirmError =
			validatePasswordConfirmation(newPassword, confirmPassword) ?? undefined;

		setPasswordError(nextPasswordError);
		setConfirmError(nextConfirmError);

		if (nextPasswordError || nextConfirmError) {
			return;
		}

		changeMutation.mutate({ newPassword });
	}

	const serverError =
		changeMutation.error instanceof Error && !isExpired ? changeMutation.error.message : null;

	if (isExpired) {
		return (
			<div className="mx-auto flex w-full max-w-sm flex-col gap-6">
				<div className="flex flex-col items-center gap-2 text-center">
					<img src="/cat-logo.svg" alt="" className="size-16 dark:invert" />
					<h1 className="text-xl font-bold tracking-tight">Temporary password expired</h1>
					<p className="text-muted-foreground text-sm">
						Your temporary password has expired. Please contact a museum administrator to issue a
						replacement password before signing in again.
					</p>
				</div>

				<Button
					type="button"
					variant="outline"
					className="w-full"
					disabled={logoutMutation.isPending}
					onClick={() => logoutMutation.mutate()}
				>
					<RiLogoutBoxRLine data-icon="inline-start" />
					{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
				</Button>
			</div>
		);
	}

	return (
		<div className="mx-auto flex w-full max-w-sm flex-col gap-6">
			<div className="flex flex-col items-center gap-2 text-center">
				<img src="/cat-logo.svg" alt="" className="size-16 dark:invert" />
				<h1 className="text-xl font-bold tracking-tight">Change your password</h1>
				<p className="text-muted-foreground text-sm">
					Replace your temporary password before accessing the staff workspace.
				</p>
			</div>

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningFill />
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
				<PasswordFields
					idPrefix="forced-password"
					password={newPassword}
					confirmPassword={confirmPassword}
					onPasswordChange={(value) => {
						setNewPassword(value);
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
					disabled={changeMutation.isPending || logoutMutation.isPending}
				/>

				<Button
					type="submit"
					className="w-full"
					disabled={changeMutation.isPending || logoutMutation.isPending}
				>
					{changeMutation.isPending ? 'Updating password...' : 'Update password'}
				</Button>

				<Button
					type="button"
					variant="outline"
					className="w-full"
					disabled={changeMutation.isPending || logoutMutation.isPending}
					onClick={() => logoutMutation.mutate()}
				>
					<RiLogoutBoxRLine data-icon="inline-start" />
					{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
				</Button>
			</form>
		</div>
	);
}
