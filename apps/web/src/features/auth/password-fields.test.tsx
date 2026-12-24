import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { evaluatePassword } from './model.password';
import { PasswordFields, type PasswordFieldsProps } from './password-fields';

function ControlledPasswordFields(
	props: Partial<
		Omit<
			PasswordFieldsProps,
			'password' | 'confirmPassword' | 'onPasswordChange' | 'onConfirmPasswordChange'
		>
	> & {
		initialPassword?: string;
		initialConfirmPassword?: string;
	}
) {
	const { initialPassword = '', initialConfirmPassword = '', ...rest } = props;
	const [password, setPassword] = useState(initialPassword);
	const [confirmPassword, setConfirmPassword] = useState(initialConfirmPassword);

	return (
		<PasswordFields
			password={password}
			confirmPassword={confirmPassword}
			onPasswordChange={setPassword}
			onConfirmPasswordChange={setConfirmPassword}
			{...rest}
		/>
	);
}

describe('PasswordFields', () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it('updates the live checklist and labeled strength meter as the user types', async () => {
		const user = userEvent.setup();
		render(<ControlledPasswordFields />);

		const passwordInput = screen.getByLabelText('New password');
		expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
		expect(screen.getByText('At least one uppercase letter')).toBeInTheDocument();
		expect(screen.getByText('At least one lowercase letter')).toBeInTheDocument();
		expect(screen.getByText('At least one digit')).toBeInTheDocument();

		await user.type(passwordInput, 'Ab1defg');
		expect(screen.getByText('Weak')).toBeInTheDocument();
		expect(screen.getByTestId('password-strength-bar')).toHaveAttribute('data-strength', 'weak');

		await user.type(passwordInput, 'h');
		expect(screen.getByText('Fair')).toBeInTheDocument();
		expect(screen.getByTestId('password-strength-bar')).toHaveAttribute('data-strength', 'fair');

		await user.type(passwordInput, 'ijkl');
		expect(screen.getByText('Good')).toBeInTheDocument();
		expect(screen.getByTestId('password-strength-bar')).toHaveAttribute('data-strength', 'good');

		await user.type(passwordInput, '!');
		expect(screen.getByText('Strong')).toBeInTheDocument();
		expect(screen.getByTestId('password-strength-bar')).toHaveAttribute('data-strength', 'strong');
	});

	it('toggles visibility independently for password and confirmation fields', async () => {
		const user = userEvent.setup();
		render(<ControlledPasswordFields />);

		const passwordInput = screen.getByLabelText('New password');
		const confirmInput = screen.getByLabelText('Confirm password');
		expect(passwordInput).toHaveAttribute('type', 'password');
		expect(confirmInput).toHaveAttribute('type', 'password');

		await user.click(screen.getByRole('button', { name: 'Show password' }));
		expect(passwordInput).toHaveAttribute('type', 'text');
		expect(confirmInput).toHaveAttribute('type', 'password');

		await user.click(screen.getByRole('button', { name: 'Show confirmation password' }));
		expect(confirmInput).toHaveAttribute('type', 'text');
	});

	it('shows mismatch error when confirmation does not match password', async () => {
		const user = userEvent.setup();
		render(<ControlledPasswordFields />);

		await user.type(screen.getByLabelText('New password'), 'Ab1!efghijkl');
		await user.type(screen.getByLabelText('Confirm password'), 'Ab1!efghijkX');

		expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
	});

	it('generates a 16-character Strong password, fills both fields, and reveals visibility', async () => {
		const user = userEvent.setup();
		const onGenerated = vi.fn();
		render(<ControlledPasswordFields allowGenerate allowCopy onGenerated={onGenerated} />);

		await user.click(screen.getByRole('button', { name: 'Generate password' }));

		const passwordInput = screen.getByLabelText<HTMLInputElement>('New password');
		const confirmInput = screen.getByLabelText<HTMLInputElement>('Confirm password');

		expect(passwordInput.value).toHaveLength(16);
		expect(confirmInput.value).toBe(passwordInput.value);
		expect(passwordInput).toHaveAttribute('type', 'text');
		expect(confirmInput).toHaveAttribute('type', 'text');
		expect(evaluatePassword(passwordInput.value).strength).toBe('strong');
		expect(screen.getByText('Strong')).toBeInTheDocument();
		expect(onGenerated).toHaveBeenCalledWith(passwordInput.value);
	});

	it('copies the generated password and shows success or failure feedback', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		render(<ControlledPasswordFields allowGenerate allowCopy initialPassword="Ab1!efghijkl" />);

		await user.click(screen.getByRole('button', { name: 'Copy password' }));
		expect(writeText).toHaveBeenCalledWith('Ab1!efghijkl');
		expect(await screen.findByText('Password copied.')).toBeInTheDocument();

		writeText.mockRejectedValueOnce(new Error('Permission denied'));
		await user.click(screen.getByRole('button', { name: 'Copy password' }));
		expect(
			await screen.findByText('Could not copy password. Copy it manually.')
		).toBeInTheDocument();
	});

	it('shows fallback error when navigator.clipboard is unavailable', async () => {
		const user = userEvent.setup();
		Object.defineProperty(navigator, 'clipboard', {
			value: undefined,
			configurable: true
		});

		render(<ControlledPasswordFields allowCopy initialPassword="Ab1!efghijkl" />);

		await user.click(screen.getByRole('button', { name: 'Copy password' }));
		expect(
			await screen.findByText('Could not copy password. Copy it manually.')
		).toBeInTheDocument();
	});

	it('hides stale copied feedback when password changes externally', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		const { rerender } = render(
			<PasswordFields
				password="Ab1!efghijkl"
				confirmPassword="Ab1!efghijkl"
				onPasswordChange={vi.fn()}
				onConfirmPasswordChange={vi.fn()}
				allowCopy
			/>
		);

		await user.click(screen.getByRole('button', { name: 'Copy password' }));
		expect(await screen.findByText('Password copied.')).toBeInTheDocument();

		rerender(
			<PasswordFields
				password="Different12!"
				confirmPassword="Different12!"
				onPasswordChange={vi.fn()}
				onConfirmPasswordChange={vi.fn()}
				allowCopy
			/>
		);

		expect(screen.queryByText('Password copied.')).not.toBeInTheDocument();
	});
});
