import { RiCheckLine, RiCloseLine, RiFileCopyLine, RiRefreshLine } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/forms';
import { cn } from '@/lib/utils';
import { evaluatePassword, generateStrongPassword, type PasswordStrength } from './model.password';

export interface PasswordFieldsProps {
	password: string;
	confirmPassword: string;
	onPasswordChange: (value: string) => void;
	onConfirmPasswordChange: (value: string) => void;
	idPrefix?: string;
	passwordLabel?: string;
	confirmLabel?: string;
	passwordAutoComplete?: string;
	confirmAutoComplete?: string;
	passwordError?: string;
	confirmError?: string;
	disabled?: boolean;
	allowGenerate?: boolean;
	allowCopy?: boolean;
	onGenerated?: (password: string) => void;
}

const strengthStyles: Record<
	PasswordStrength,
	{ barClass: string; textClass: string; width: string }
> = {
	weak: { barClass: 'bg-red-500', textClass: 'text-red-600 dark:text-red-400', width: 'w-1/4' },
	fair: {
		barClass: 'bg-orange-500',
		textClass: 'text-orange-600 dark:text-orange-400',
		width: 'w-2/4'
	},
	good: { barClass: 'bg-lime-500', textClass: 'text-lime-700 dark:text-lime-400', width: 'w-3/4' },
	strong: {
		barClass: 'bg-green-600',
		textClass: 'text-green-700 dark:text-green-400',
		width: 'w-full'
	}
};

interface CopyState {
	status: 'copied' | 'error';
	password: string;
}

export function PasswordFields({
	password,
	confirmPassword,
	onPasswordChange,
	onConfirmPasswordChange,
	idPrefix = 'password',
	passwordLabel = 'New password',
	confirmLabel = 'Confirm password',
	passwordAutoComplete = 'new-password',
	confirmAutoComplete = 'new-password',
	passwordError,
	confirmError,
	disabled = false,
	allowGenerate = false,
	allowCopy = false,
	onGenerated
}: PasswordFieldsProps) {
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [copyState, setCopyState] = useState<CopyState | null>(null);

	const copyStatus = copyState && copyState.password === password ? copyState.status : null;
	const evaluation = evaluatePassword(password);
	const strengthStyle = strengthStyles[evaluation.strength];
	const mismatchError =
		confirmPassword.length > 0 && confirmPassword !== password ? 'Passwords do not match.' : null;
	const displayedConfirmError = confirmError ?? mismatchError;

	const passwordId = `${idPrefix}-new`;
	const confirmId = `${idPrefix}-confirm`;
	function handleGenerate() {
		const generated = generateStrongPassword();
		onPasswordChange(generated);
		onConfirmPasswordChange(generated);
		setShowPassword(true);
		setShowConfirm(true);
		setCopyState(null);
		onGenerated?.(generated);
	}

	async function handleCopy() {
		if (!password) {
			return;
		}
		try {
			if (!navigator.clipboard?.writeText) {
				setCopyState({ status: 'error', password });
				return;
			}
			await navigator.clipboard.writeText(password);
			setCopyState({ status: 'copied', password });
		} catch {
			setCopyState({ status: 'error', password });
		}
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-1.5">
				<FormField
					type="password"
					label={passwordLabel}
					labelAction={
						allowGenerate || allowCopy ? (
							<div className="flex items-center gap-1.5">
								{allowGenerate ? (
									<Button
										type="button"
										variant="outline"
										size="xs"
										disabled={disabled}
										onClick={handleGenerate}
									>
										<RiRefreshLine data-icon="inline-start" />
										Generate password
									</Button>
								) : null}
								{allowCopy ? (
									<Button
										type="button"
										variant="outline"
										size="xs"
										disabled={disabled || !password}
										onClick={() => void handleCopy()}
									>
										<RiFileCopyLine data-icon="inline-start" />
										Copy password
									</Button>
								) : null}
							</div>
						) : null
					}
					id={passwordId}
					name="newPassword"
					autoComplete={passwordAutoComplete}
					value={password}
					onValueChange={(value) => {
						onPasswordChange(value);
						if (copyState !== null) {
							setCopyState(null);
						}
					}}
					visible={showPassword}
					onVisibleChange={setShowPassword}
					error={passwordError}
					disabled={disabled}
				/>

				{copyStatus === 'copied' ? (
					<p className="text-xs text-green-700 dark:text-green-400" role="status">
						Password copied.
					</p>
				) : null}
				{copyStatus === 'error' ? (
					<p className="text-destructive text-xs" role="alert">
						Could not copy password. Copy it manually.
					</p>
				) : null}

				<div className="flex flex-col gap-2 pt-1">
					<div className="flex items-center justify-between text-xs">
						<span className="text-muted-foreground">Password strength</span>
						{password.length > 0 ? (
							<span className={cn('font-medium', strengthStyle.textClass)}>{evaluation.label}</span>
						) : (
							<span className="text-muted-foreground">Enter a password</span>
						)}
					</div>
					<div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
						<div
							data-testid="password-strength-bar"
							data-strength={password.length > 0 ? evaluation.strength : 'none'}
							className={cn(
								'h-full transition-all',
								password.length > 0 ? cn(strengthStyle.barClass, strengthStyle.width) : 'w-0'
							)}
						/>
					</div>

					<ul className="grid gap-1 text-xs" aria-label="Password requirements">
						{evaluation.requirements.map((req) => (
							<li
								key={req.key}
								className={cn(
									'flex items-center gap-1.5',
									req.met ? 'text-green-700 dark:text-green-400' : 'text-muted-foreground'
								)}
							>
								{req.met ? (
									<RiCheckLine className="size-3.5 shrink-0" aria-hidden="true" />
								) : (
									<RiCloseLine className="size-3.5 shrink-0" aria-hidden="true" />
								)}
								<span>{req.label}</span>
							</li>
						))}
					</ul>
				</div>
			</div>

			<FormField
				type="password"
				label={confirmLabel}
				toggleLabel="confirmation password"
				id={confirmId}
				name="confirmPassword"
				autoComplete={confirmAutoComplete}
				value={confirmPassword}
				onValueChange={onConfirmPasswordChange}
				visible={showConfirm}
				onVisibleChange={setShowConfirm}
				error={displayedConfirmError ?? undefined}
				disabled={disabled}
			/>
		</div>
	);
}
