import {
	RiCheckLine,
	RiCloseLine,
	RiEyeLine,
	RiEyeOffLine,
	RiFileCopyLine,
	RiRefreshLine
} from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

type CopyStatus = 'idle' | 'copied' | 'error';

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
	const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

	const evaluation = evaluatePassword(password);
	const strengthStyle = strengthStyles[evaluation.strength];
	const mismatchError =
		confirmPassword.length > 0 && confirmPassword !== password ? 'Passwords do not match.' : null;
	const displayedConfirmError = confirmError ?? mismatchError;

	const passwordId = `${idPrefix}-new`;
	const confirmId = `${idPrefix}-confirm`;
	const passwordErrorId = `${idPrefix}-new-error`;
	const confirmErrorId = `${idPrefix}-confirm-error`;

	function handleGenerate() {
		const generated = generateStrongPassword();
		onPasswordChange(generated);
		onConfirmPasswordChange(generated);
		setShowPassword(true);
		setShowConfirm(true);
		setCopyStatus('idle');
		onGenerated?.(generated);
	}

	async function handleCopy() {
		if (!password) {
			return;
		}
		try {
			if (!navigator.clipboard?.writeText) {
				setCopyStatus('error');
				return;
			}
			await navigator.clipboard.writeText(password);
			setCopyStatus('copied');
		} catch {
			setCopyStatus('error');
		}
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-1.5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<Label htmlFor={passwordId}>{passwordLabel}</Label>
					{allowGenerate || allowCopy ? (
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
					) : null}
				</div>

				<div className="relative">
					<Input
						id={passwordId}
						name="newPassword"
						type={showPassword ? 'text' : 'password'}
						autoComplete={passwordAutoComplete}
						className="pr-9"
						value={password}
						onChange={(e) => {
							onPasswordChange(e.target.value);
							if (copyStatus !== 'idle') {
								setCopyStatus('idle');
							}
						}}
						aria-invalid={Boolean(passwordError)}
						aria-describedby={passwordError ? passwordErrorId : undefined}
						disabled={disabled}
					/>
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						className="absolute top-1/2 right-1 -translate-y-1/2"
						onClick={() => setShowPassword((prev) => !prev)}
						aria-label={showPassword ? 'Hide password' : 'Show password'}
						aria-pressed={showPassword}
						disabled={disabled}
					>
						{showPassword ? <RiEyeOffLine /> : <RiEyeLine />}
					</Button>
				</div>

				{passwordError ? (
					<p id={passwordErrorId} className="text-destructive text-xs">
						{passwordError}
					</p>
				) : null}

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

			<div className="flex flex-col gap-1.5">
				<Label htmlFor={confirmId}>{confirmLabel}</Label>
				<div className="relative">
					<Input
						id={confirmId}
						name="confirmPassword"
						type={showConfirm ? 'text' : 'password'}
						autoComplete={confirmAutoComplete}
						className="pr-9"
						value={confirmPassword}
						onChange={(e) => onConfirmPasswordChange(e.target.value)}
						aria-invalid={Boolean(displayedConfirmError)}
						aria-describedby={displayedConfirmError ? confirmErrorId : undefined}
						disabled={disabled}
					/>
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						className="absolute top-1/2 right-1 -translate-y-1/2"
						onClick={() => setShowConfirm((prev) => !prev)}
						aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
						aria-pressed={showConfirm}
						disabled={disabled}
					>
						{showConfirm ? <RiEyeOffLine /> : <RiEyeLine />}
					</Button>
				</div>
				{displayedConfirmError ? (
					<p id={confirmErrorId} className="text-destructive text-xs">
						{displayedConfirmError}
					</p>
				) : null}
			</div>
		</div>
	);
}
