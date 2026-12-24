import { RiErrorWarningLine } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordFields, validateNewPassword, validatePasswordConfirmation } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { ROLE_LABELS, STAFF_ROLES, staffProfileSchema } from './model';
import {
	StaffApiError,
	createStaffMemberMutationOptions,
	updateStaffMemberMutationOptions,
	type StaffMemberDetail,
	type StaffRole
} from './queries';

export interface StaffFormDialogProps {
	mode: 'create' | 'edit';
	staff?: StaffMemberDetail;
	currentStaffId: string;
	client?: typeof defaultApiClient;
	onOpenChange: (open: boolean) => void;
	onSaved: () => void;
	onSessionExpired?: () => void;
}

interface FieldErrors {
	displayName?: string;
	email?: string;
	roles?: string;
	password?: string;
	confirmPassword?: string;
}

export function StaffFormDialog({
	mode,
	staff,
	currentStaffId,
	client = defaultApiClient,
	onOpenChange,
	onSaved,
	onSessionExpired
}: StaffFormDialogProps) {
	const isEdit = mode === 'edit' && Boolean(staff);
	const isSelf = Boolean(isEdit && staff && staff.id === currentStaffId);

	const [displayName, setDisplayName] = useState(staff?.displayName ?? '');
	const [email, setEmail] = useState(staff?.email ?? '');
	const [roles, setRoles] = useState<StaffRole[]>(staff?.roles ?? []);
	const [temporaryPassword, setTemporaryPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createStaffMemberMutationOptions(client));
	const updateMutation = useMutation(updateStaffMemberMutationOptions(client));
	const isPending = createMutation.isPending || updateMutation.isPending;

	function toggleRole(role: StaffRole, checked: boolean) {
		setRoles((current) => {
			if (checked) {
				return current.includes(role) ? current : [...current, role];
			}
			return current.filter((item) => item !== role);
		});
		if (fieldErrors.roles) {
			setFieldErrors((current) => ({ ...current, roles: undefined }));
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setServerError(null);

		const parsed = staffProfileSchema.safeParse({ displayName, email, roles });
		const nextErrors: FieldErrors = {};

		if (!parsed.success) {
			for (const issue of parsed.error.issues) {
				const key = issue.path[0];
				if (key === 'displayName' && !nextErrors.displayName) {
					nextErrors.displayName = issue.message;
				} else if (key === 'email' && !nextErrors.email) {
					nextErrors.email = issue.message;
				} else if (key === 'roles' && !nextErrors.roles) {
					nextErrors.roles = issue.message;
				}
			}
		}

		if (!isEdit) {
			const passwordError = validateNewPassword(temporaryPassword);
			const confirmError = validatePasswordConfirmation(temporaryPassword, confirmPassword);
			if (passwordError) {
				nextErrors.password = passwordError;
			}
			if (confirmError) {
				nextErrors.confirmPassword = confirmError;
			}
		}

		if (Object.keys(nextErrors).length > 0 || !parsed.success) {
			setFieldErrors(nextErrors);
			return;
		}

		setFieldErrors({});

		try {
			if (isEdit && staff) {
				const patch: {
					displayName?: string;
					email?: string;
					roles?: StaffRole[];
				} = {};
				if (parsed.data.displayName !== staff.displayName) {
					patch.displayName = parsed.data.displayName;
				}
				if (parsed.data.email.toLowerCase() !== staff.email.toLowerCase()) {
					patch.email = parsed.data.email;
				}
				if (!isSelf) {
					const nextRoles = [...parsed.data.roles].sort();
					const currentRoles = [...staff.roles].sort();
					const rolesChanged =
						nextRoles.length !== currentRoles.length ||
						nextRoles.some((role, idx) => role !== currentRoles[idx]);
					if (rolesChanged) {
						patch.roles = parsed.data.roles;
					}
				}
				if (Object.keys(patch).length > 0) {
					await updateMutation.mutateAsync({ id: staff.id, body: patch });
					onSaved();
				}
			} else {
				await createMutation.mutateAsync({
					displayName: parsed.data.displayName,
					email: parsed.data.email,
					roles: parsed.data.roles,
					temporaryPassword
				});
				onSaved();
			}
			onOpenChange(false);
		} catch (err) {
			if (err instanceof StaffApiError && err.status === 401) {
				onSessionExpired?.();
				return;
			}
			setServerError(
				err instanceof Error ? err.message : 'Unable to save staff member. Please try again.'
			);
		}
	}

	return (
		<Dialog open onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit staff member' : 'Add staff member'}</DialogTitle>
					<DialogDescription>
						{isEdit
							? 'Update name, email, or assigned Roles. Changing email or Roles revokes active sessions.'
							: 'New Staff Members start active with a 24-hour temporary password.'}
					</DialogDescription>
				</DialogHeader>

				<form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
					{serverError ? (
						<Alert variant="destructive">
							<RiErrorWarningLine />
							<AlertDescription>{serverError}</AlertDescription>
						</Alert>
					) : null}

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="staff-display-name">Full name</Label>
						<Input
							id="staff-display-name"
							value={displayName}
							disabled={isPending}
							aria-invalid={Boolean(fieldErrors.displayName)}
							onChange={(event) => {
								setDisplayName(event.target.value);
								if (fieldErrors.displayName) {
									setFieldErrors((current) => ({ ...current, displayName: undefined }));
								}
							}}
						/>
						{fieldErrors.displayName ? (
							<p className="text-destructive text-xs">{fieldErrors.displayName}</p>
						) : null}
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="staff-email">Email</Label>
						<Input
							id="staff-email"
							type="email"
							value={email}
							disabled={isPending}
							aria-invalid={Boolean(fieldErrors.email)}
							onChange={(event) => {
								setEmail(event.target.value);
								if (fieldErrors.email) {
									setFieldErrors((current) => ({ ...current, email: undefined }));
								}
							}}
						/>
						{fieldErrors.email ? (
							<p className="text-destructive text-xs">{fieldErrors.email}</p>
						) : null}
					</div>

					<fieldset className="flex flex-col gap-2">
						<legend className="text-xs font-medium">Roles</legend>
						<div className="flex flex-col gap-2">
							{STAFF_ROLES.map((role) => {
								const checkboxId = `staff-role-${role}`;
								return (
									<div key={role} className="flex items-center gap-2">
										<Checkbox
											id={checkboxId}
											checked={roles.includes(role)}
											disabled={isPending || isSelf}
											onCheckedChange={(checked) => toggleRole(role, Boolean(checked))}
										/>
										<Label htmlFor={checkboxId} className="font-normal">
											{ROLE_LABELS[role]}
										</Label>
									</div>
								);
							})}
						</div>
						{isSelf ? (
							<p className="text-muted-foreground text-xs">
								Another administrator must change your Roles.
							</p>
						) : null}
						{fieldErrors.roles ? (
							<p className="text-destructive text-xs">{fieldErrors.roles}</p>
						) : null}
					</fieldset>

					{!isEdit ? (
						<PasswordFields
							idPrefix="create-staff-password"
							passwordLabel="Temporary password"
							confirmLabel="Confirm temporary password"
							password={temporaryPassword}
							confirmPassword={confirmPassword}
							onPasswordChange={(value) => {
								setTemporaryPassword(value);
								if (fieldErrors.password) {
									setFieldErrors((current) => ({ ...current, password: undefined }));
								}
							}}
							onConfirmPasswordChange={(value) => {
								setConfirmPassword(value);
								if (fieldErrors.confirmPassword) {
									setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
								}
							}}
							passwordError={fieldErrors.password}
							confirmError={fieldErrors.confirmPassword}
							disabled={isPending}
							allowGenerate
							allowCopy
							onGenerated={() => {
								setFieldErrors((current) => ({
									...current,
									password: undefined,
									confirmPassword: undefined
								}));
							}}
						/>
					) : null}

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isPending}>
							{isEdit
								? isPending
									? 'Saving...'
									: 'Save changes'
								: isPending
									? 'Creating...'
									: 'Create staff member'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
