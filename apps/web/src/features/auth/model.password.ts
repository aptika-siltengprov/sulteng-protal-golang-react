import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;
export const STRONG_PASSWORD_LENGTH = 12;
export const GENERATED_PASSWORD_LENGTH = 16;

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong';
export type PasswordStrengthLabel = 'Weak' | 'Fair' | 'Good' | 'Strong';
export type PasswordRequirementKey = 'minLength' | 'uppercase' | 'lowercase' | 'digit';

export interface PasswordRequirement {
	key: PasswordRequirementKey;
	label: string;
	met: boolean;
}

export interface PasswordEvaluation {
	requirements: PasswordRequirement[];
	allRequirementsMet: boolean;
	hasSymbol: boolean;
	strength: PasswordStrength;
	label: PasswordStrengthLabel;
	meetsPolicy: boolean;
}

const UPPERCASE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijkmnopqrstuvwxyz';
const DIGIT_CHARS = '23456789';
const SYMBOL_CHARS = '!@#$%^&*()-_=+[]{}';
const ALL_GENERATOR_CHARS = `${UPPERCASE_CHARS}${LOWERCASE_CHARS}${DIGIT_CHARS}${SYMBOL_CHARS}`;

function randomIndex(max: number): number {
	const buffer = new Uint32Array(1);
	const limit = Math.floor(0x1_0000_0000 / max) * max;
	let value: number;
	do {
		globalThis.crypto.getRandomValues(buffer);
		value = buffer[0] ?? 0;
	} while (value >= limit);
	return value % max;
}

function pickRandomChar(alphabet: string): string {
	return alphabet[randomIndex(alphabet.length)] ?? alphabet[0]!;
}

export function evaluatePassword(password: string): PasswordEvaluation {
	const hasMinLength = Array.from(password).length >= MIN_PASSWORD_LENGTH;
	const hasUppercase = /\p{Lu}/u.test(password);
	const hasLowercase = /\p{Ll}/u.test(password);
	const hasDigit = /\p{Nd}/u.test(password);
	const hasSymbol = /[^\p{L}\p{N}\s]/u.test(password);

	const requirements: PasswordRequirement[] = [
		{ key: 'minLength', label: 'At least 8 characters', met: hasMinLength },
		{ key: 'uppercase', label: 'At least one uppercase letter', met: hasUppercase },
		{ key: 'lowercase', label: 'At least one lowercase letter', met: hasLowercase },
		{ key: 'digit', label: 'At least one digit', met: hasDigit }
	];

	const allRequirementsMet = requirements.every((req) => req.met);
	const charCount = Array.from(password).length;

	if (!allRequirementsMet) {
		return {
			requirements,
			allRequirementsMet: false,
			hasSymbol,
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		};
	}

	if (charCount >= STRONG_PASSWORD_LENGTH && hasSymbol) {
		return {
			requirements,
			allRequirementsMet: true,
			hasSymbol,
			strength: 'strong',
			label: 'Strong',
			meetsPolicy: true
		};
	}

	if (charCount >= STRONG_PASSWORD_LENGTH) {
		return {
			requirements,
			allRequirementsMet: true,
			hasSymbol,
			strength: 'good',
			label: 'Good',
			meetsPolicy: true
		};
	}

	return {
		requirements,
		allRequirementsMet: true,
		hasSymbol,
		strength: 'fair',
		label: 'Fair',
		meetsPolicy: true
	};
}

export const PASSWORD_POLICY_ERROR = 'Choose a password that meets all requirements.';
export const PASSWORD_REUSE_ERROR = 'New password must be different from your current password.';

export const newPasswordSchema = z
	.string()
	.refine((value) => evaluatePassword(value).meetsPolicy, PASSWORD_POLICY_ERROR);

const confirmMatches = (data: { newPassword: string; confirmPassword: string }) =>
	data.confirmPassword.length === 0 || data.newPassword === data.confirmPassword;

export const passwordConfirmationSchema = z
	.object({
		newPassword: z.string(),
		confirmPassword: z.string().min(1, 'Please confirm your password.')
	})
	.refine(confirmMatches, {
		message: 'Passwords do not match.',
		path: ['confirmPassword']
	});

export const passwordChangeSchema = z
	.object({
		newPassword: newPasswordSchema,
		confirmPassword: z.string().min(1, 'Please confirm your password.')
	})
	.refine(confirmMatches, {
		message: 'Passwords do not match.',
		path: ['confirmPassword']
	});

export function validateNewPassword(
	newPassword: string,
	options?: { currentPassword?: string }
): string | null {
	const parsed = newPasswordSchema.safeParse(newPassword);
	if (!parsed.success) {
		return parsed.error.issues[0]?.message ?? PASSWORD_POLICY_ERROR;
	}
	if (options?.currentPassword && newPassword === options.currentPassword) {
		return PASSWORD_REUSE_ERROR;
	}
	return null;
}

export function validatePasswordConfirmation(
	newPassword: string,
	confirmPassword: string
): string | null {
	const parsed = passwordConfirmationSchema.safeParse({ newPassword, confirmPassword });
	if (!parsed.success) {
		return parsed.error.issues[0]?.message ?? 'Passwords do not match.';
	}
	return null;
}

export function generateStrongPassword(length = GENERATED_PASSWORD_LENGTH): string {
	const targetLength = Math.max(length, STRONG_PASSWORD_LENGTH);
	const chars = [
		pickRandomChar(UPPERCASE_CHARS),
		pickRandomChar(LOWERCASE_CHARS),
		pickRandomChar(DIGIT_CHARS),
		pickRandomChar(SYMBOL_CHARS)
	];

	while (chars.length < targetLength) {
		chars.push(pickRandomChar(ALL_GENERATOR_CHARS));
	}

	for (let i = chars.length - 1; i > 0; i -= 1) {
		const j = randomIndex(i + 1);
		const temp = chars[i]!;
		chars[i] = chars[j]!;
		chars[j] = temp;
	}

	return chars.join('');
}

export function isTempPasswordExpired(
	staff: { mustChangePassword: boolean; tempPasswordExpiresAt?: string | null },
	now: Date = new Date()
): boolean {
	if (!staff.mustChangePassword || !staff.tempPasswordExpiresAt) {
		return false;
	}
	const expiresAt = Date.parse(staff.tempPasswordExpiresAt);
	if (Number.isNaN(expiresAt)) {
		return false;
	}
	return expiresAt <= now.getTime();
}
