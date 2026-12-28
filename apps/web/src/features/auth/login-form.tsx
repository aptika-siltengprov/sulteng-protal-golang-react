import { RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/forms';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { loginSchema } from './model';
import { loginMutationOptions, resetSessionCache, type StaffMember } from './queries';

export interface LoginFormProps {
	client?: typeof defaultApiClient;
	onSuccess?: (staff: StaffMember) => void;
}

interface FieldErrors {
	email?: string;
	password?: string;
}

export function LoginForm({ client = defaultApiClient, onSuccess }: LoginFormProps) {
	const queryClient = useQueryClient();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [stayLoggedIn, setStayLoggedIn] = useState(false);
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

	const loginMutation = useMutation({
		...loginMutationOptions(client),
		onSuccess: async (staff) => {
			await resetSessionCache(queryClient, staff);
			onSuccess?.(staff);
		}
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = loginSchema.safeParse({ email, password, stayLoggedIn });
		if (!parsed.success) {
			const nextErrors: FieldErrors = {};
			for (const issue of parsed.error.issues) {
				if (issue.path[0] === 'email' && !nextErrors.email) {
					nextErrors.email = issue.message;
				}
				if (issue.path[0] === 'password' && !nextErrors.password) {
					nextErrors.password = issue.message;
				}
			}
			setFieldErrors(nextErrors);
			return;
		}

		setFieldErrors({});
		loginMutation.mutate(parsed.data);
	}

	const serverError = loginMutation.error instanceof Error ? loginMutation.error.message : null;

	return (
		<div className="mx-auto flex w-full max-w-sm flex-col gap-6">
			<div className="flex flex-col items-center gap-4 text-center">
				<img src="/cat-logo.svg" alt="" className="size-24 dark:invert" />

				<div>
					<h1 className="font-mono text-xl font-semibold tracking-wide">Mee At Portal</h1>
					<p className="text-muted-foreground">Sign in with your staff credentials</p>
				</div>
			</div>

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningFill />
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
				<FormField
					label="Email"
					id="login-email"
					name="email"
					type="email"
					autoComplete="email"
					placeholder="operator@gov.local"
					value={email}
					onValueChange={(value) => {
						setEmail(value);
						if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
					}}
					error={fieldErrors.email}
					disabled={loginMutation.isPending}
				/>
				<FormField
					label="Password"
					labelAction={
						<Link
							to="/forgot-password"
							className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
						>
							Forgot password?
						</Link>
					}
					id="login-password"
					name="password"
					type="password"
					autoComplete="current-password"
					value={password}
					onValueChange={(value) => {
						setPassword(value);
						if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
					}}
					error={fieldErrors.password}
					disabled={loginMutation.isPending}
				/>
				<FormField
					label="Stay logged in"
					type="switch"
					id="stay-logged-in"
					checked={stayLoggedIn}
					onCheckedChange={setStayLoggedIn}
					disabled={loginMutation.isPending}
				/>

				<Button type="submit" className="w-full" disabled={loginMutation.isPending}>
					{loginMutation.isPending ? 'Signing in...' : 'Sign in'}
				</Button>
			</form>
		</div>
	);
}
