import { describe, expect, it } from 'vitest';
import {
	evaluatePassword,
	generateStrongPassword,
	isTempPasswordExpired,
	PASSWORD_POLICY_ERROR,
	PASSWORD_REUSE_ERROR,
	passwordChangeSchema,
	validateNewPassword,
	validatePasswordConfirmation
} from './model.password';

describe('evaluatePassword', () => {
	it('marks passwords missing mandatory requirements or under 8 characters as Weak', () => {
		expect(evaluatePassword('')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
		expect(evaluatePassword('Ab1defg')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
		expect(
			evaluatePassword('Ab1defg')
				.requirements.filter((r) => !r.met)
				.map((r) => r.key)
		).toEqual(['minLength']);
		expect(
			evaluatePassword('abcdefg1')
				.requirements.filter((r) => !r.met)
				.map((r) => r.key)
		).toEqual(['uppercase']);
		expect(
			evaluatePassword('ABCDEFGH1')
				.requirements.filter((r) => !r.met)
				.map((r) => r.key)
		).toEqual(['lowercase']);
		expect(
			evaluatePassword('Abcdefgh')
				.requirements.filter((r) => !r.met)
				.map((r) => r.key)
		).toEqual(['digit']);
	});

	it('marks valid passwords with 8 to 11 characters as Fair even with a symbol', () => {
		expect(evaluatePassword('Ab1defgh')).toMatchObject({
			strength: 'fair',
			label: 'Fair',
			meetsPolicy: true
		});
		expect(evaluatePassword('Ab1!efghijk')).toMatchObject({
			strength: 'fair',
			label: 'Fair',
			meetsPolicy: true
		});
	});

	it('marks valid passwords with 12 or more characters without a symbol as Good', () => {
		expect(evaluatePassword('Ab1defghijkl')).toMatchObject({
			strength: 'good',
			label: 'Good',
			meetsPolicy: true,
			hasSymbol: false
		});
		expect(evaluatePassword('Ab1defghijké')).toMatchObject({
			strength: 'good',
			label: 'Good',
			meetsPolicy: true,
			hasSymbol: false
		});
		expect(evaluatePassword('Ab1defghijk ')).toMatchObject({
			strength: 'good',
			label: 'Good',
			meetsPolicy: true,
			hasSymbol: false
		});
	});

	it('marks valid passwords with 12 or more characters and a symbol as Strong', () => {
		expect(evaluatePassword('Ab1!efghijkl')).toMatchObject({
			strength: 'strong',
			label: 'Strong',
			meetsPolicy: true,
			hasSymbol: true
		});
	});
});

describe('validateNewPassword', () => {
	it('rejects weak passwords and reuse of current password', () => {
		expect(validateNewPassword('weak')).toBe(PASSWORD_POLICY_ERROR);
		expect(validateNewPassword('Ab1defgh', { currentPassword: 'Ab1defgh' })).toBe(
			PASSWORD_REUSE_ERROR
		);
		expect(validateNewPassword('Ab1defgh', { currentPassword: 'OtherPass1' })).toBeNull();
		expect(validateNewPassword('Ab1defgh')).toBeNull();
	});
});

describe('validatePasswordConfirmation', () => {
	it('rejects empty or mismatched confirmations and accepts matching values', () => {
		expect(validatePasswordConfirmation('Ab1defgh', '')).toBe('Please confirm your password.');
		expect(validatePasswordConfirmation('Ab1defgh', 'Ab1defgX')).toBe('Passwords do not match.');
		expect(validatePasswordConfirmation('Ab1defgh', 'Ab1defgh')).toBeNull();
	});
});

describe('passwordChangeSchema', () => {
	it('validates both password policy and confirmation with Zod', () => {
		const weak = passwordChangeSchema.safeParse({ newPassword: 'weak', confirmPassword: '' });
		expect(weak.success).toBe(false);
		if (!weak.success) {
			expect(weak.error.issues.map((issue) => issue.path[0])).toEqual([
				'newPassword',
				'confirmPassword'
			]);
		}

		const mismatch = passwordChangeSchema.safeParse({
			newPassword: 'ValidPassword1',
			confirmPassword: 'DifferentPassword1'
		});
		expect(mismatch.success).toBe(false);
		if (!mismatch.success) {
			expect(mismatch.error.issues[0]?.message).toBe('Passwords do not match.');
		}

		expect(
			passwordChangeSchema.safeParse({
				newPassword: 'ValidPassword1',
				confirmPassword: 'ValidPassword1'
			}).success
		).toBe(true);
	});
});

describe('generateStrongPassword', () => {
	it('produces a 16-character password meeting Strong criteria', () => {
		for (let i = 0; i < 20; i += 1) {
			const password = generateStrongPassword();
			expect(password).toHaveLength(16);
			expect(evaluatePassword(password)).toMatchObject({
				strength: 'strong',
				label: 'Strong',
				meetsPolicy: true,
				hasSymbol: true
			});
		}
	});
});

describe('isTempPasswordExpired', () => {
	const now = new Date('2026-12-24T12:00:00Z');

	it('returns true only when mustChangePassword is true and expiry is in the past or equal', () => {
		expect(
			isTempPasswordExpired(
				{ mustChangePassword: true, tempPasswordExpiresAt: '2026-12-24T11:59:59Z' },
				now
			)
		).toBe(true);
		expect(
			isTempPasswordExpired(
				{ mustChangePassword: true, tempPasswordExpiresAt: '2026-12-24T12:00:00Z' },
				now
			)
		).toBe(true);
		expect(
			isTempPasswordExpired(
				{ mustChangePassword: true, tempPasswordExpiresAt: '2026-12-24T12:00:01Z' },
				now
			)
		).toBe(false);
		expect(
			isTempPasswordExpired(
				{ mustChangePassword: false, tempPasswordExpiresAt: '2026-12-24T11:00:00Z' },
				now
			)
		).toBe(false);
		expect(
			isTempPasswordExpired({ mustChangePassword: true, tempPasswordExpiresAt: null }, now)
		).toBe(false);
	});
});
