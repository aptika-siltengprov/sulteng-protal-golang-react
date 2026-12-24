import { describe, expect, it } from 'vitest';
import {
	evaluatePassword,
	generateStrongPassword,
	isTempPasswordExpired,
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
		expect(evaluatePassword('abcdefgh')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
		expect(evaluatePassword('ABCDEFGH1')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
		expect(evaluatePassword('Abcdefgh')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
		expect(evaluatePassword('abcdefg1')).toMatchObject({
			strength: 'weak',
			label: 'Weak',
			meetsPolicy: false
		});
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

describe('validatePasswordConfirmation', () => {
	it('rejects empty or mismatched confirmations and accepts matching values', () => {
		expect(validatePasswordConfirmation('Ab1defgh', '')).toBe('Please confirm your password.');
		expect(validatePasswordConfirmation('Ab1defgh', 'Ab1defgX')).toBe('Passwords do not match.');
		expect(validatePasswordConfirmation('Ab1defgh', 'Ab1defgh')).toBeNull();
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
