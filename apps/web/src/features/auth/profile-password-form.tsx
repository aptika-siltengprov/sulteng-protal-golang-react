import {
	RiCheckboxCircleFill,
	RiErrorWarningFill,
	RiEyeLine,
	RiEyeOffLine
} from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { StaffMember } from './model';
import { evaluatePassword, validatePasswordConfirmation } from './model.password';
import { PasswordFields } from './password-fields';
import { AuthApiError, authKeys, changePasswordMutationOptions } from './queries';

export interface ProfilePasswordFormProps {
	client?: typeof defaultApiClient;
	onSuccess?: (staff: StaffMember) => void;
	onSessionRevoked?: () => void;
}

export function ProfilePasswordForm({
	client = defaultApiClient,
	onSuccess,
	onSessionRevoked
}: ProfilePasswordFormProps) {
	const queryClient = useQueryClient();
	const [currentPassword, setCurrentPassword] = useState('');
	const [showCurrentPassword, setShowCurrentPassword] = useState(false);
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [currentError, setCurrentError] = useState<string | undefined>();
	const [passwordError, setPasswordError] = useState<string | undefined>();
	const [confirmError, setConfirmError] = useState<string | undefined>();
	const [succeeded, setSucceeded] = useState(false);

	const changeMutation = useMutation({
		...changePasswordMutationOptions(client),
		onSuccess: (updated) => {
			setCurrentPassword('');
			setNewPassword('');
			setConfirmPassword('');
			setShowCurrentPassword(false);
			setSucceeded(true);
			queryClient.setQueryData(authKeys.me(), updated);
			onSuccess?.(updated);
		},
		onError: (error) => {
			setSucceeded(false);
			if (error instanceof AuthApiError && error.status === 401) {
				queryClient.setQueryData(authKeys.me(), null);
				onSessionRevoked?.();
			}
		}
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setSucceeded(false);

		const nextCurrentError = currentPassword ? undefined : 'Current password is required.';
		const evaluation = evaluatePassword(newPassword);
		let nextPasswordError: string | undefined;
		if (!evaluation.meetsPolicy) {
			nextPasswordError = 'Choose a password that meets all requirements.';
		} else if (currentPassword && newPassword === currentPassword) {
			nextPasswordError = 'New password must be different from your current password.';
		}
		const nextConfirmError =
			validatePasswordConfirmation(newPassword, confirmPassword) ?? undefined;

		setCurrentError(nextCurrentError);
		setPasswordError(nextPasswordError);
		setConfirmError(nextConfirmError);

		if (nextCurrentError || nextPasswordError || nextConfirmError) {
			return;
		}

		changeMutation.mutate({ currentPassword, newPassword });
	}

	const serverError = changeMutation.error instanceof Error ? changeMutation.error.message : null;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Change password</CardTitle>
				<CardDescription>
					Updating your password keeps your current session active and signs you out of all other
					devices.
				</CardDescription>
			</CardHeader>
			<CardContent className="max-w-md">
				<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
					{succeeded ? (
						<Alert>
							<RiCheckboxCircleFill />
							<AlertDescription>
								Password updated. Your current session stays active, and all other devices have been
								signed out.
							</AlertDescription>
						</Alert>
					) : null}

					{serverError ? (
						<Alert variant="destructive">
							<RiErrorWarningFill />
							<AlertDescription>{serverError}</AlertDescription>
						</Alert>
					) : null}

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="profile-current-password">Current password</Label>
						<div className="relative">
							<Input
								id="profile-current-password"
								name="currentPassword"
								type={showCurrentPassword ? 'text' : 'password'}
								autoComplete="current-password"
								className="pr-9"
								value={currentPassword}
								onChange={(e) => {
									setCurrentPassword(e.target.value);
									if (currentError) {
										setCurrentError(undefined);
									}
									if (succeeded) {
										setSucceeded(false);
									}
								}}
								aria-invalid={Boolean(currentError)}
								aria-describedby={currentError ? 'profile-current-password-error' : undefined}
								disabled={changeMutation.isPending}
							/>
							<Button
								type="button"
								variant="ghost"
								size="icon-xs"
								className="absolute top-1/2 right-1 -translate-y-1/2"
								onClick={() => setShowCurrentPassword((prev) => !prev)}
								aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
								aria-pressed={showCurrentPassword}
								disabled={changeMutation.isPending}
							>
								{showCurrentPassword ? <RiEyeOffLine /> : <RiEyeLine />}
							</Button>
						</div>
						{currentError ? (
							<p id="profile-current-password-error" className="text-destructive text-xs">
								{currentError}
							</p>
						) : null}
					</div>

					<PasswordFields
						idPrefix="profile-password"
						passwordLabel="New password"
						confirmLabel="Confirm new password"
						password={newPassword}
						confirmPassword={confirmPassword}
						onPasswordChange={(value) => {
							setNewPassword(value);
							if (passwordError) {
								setPasswordError(undefined);
							}
							if (succeeded) {
								setSucceeded(false);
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
						disabled={changeMutation.isPending}
					/>

					<div>
						<Button type="submit" disabled={changeMutation.isPending}>
							{changeMutation.isPending ? 'Updating password...' : 'Update password'}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
