import { describe, expect, it } from 'vitest';
import { resolveSafeRedirect } from './model';

describe('resolveSafeRedirect', () => {
	it('accepts safe relative paths', () => {
		expect(resolveSafeRedirect('/admin')).toBe('/admin');
		expect(resolveSafeRedirect('/admin/articles?page=2')).toBe('/admin/articles?page=2');
		expect(resolveSafeRedirect('/admin/events#details')).toBe('/admin/events#details');
	});

	it('falls back to /admin for empty or unsafe redirect values', () => {
		expect(resolveSafeRedirect(undefined)).toBe('/admin');
		expect(resolveSafeRedirect('')).toBe('/admin');
		expect(resolveSafeRedirect('   ')).toBe('/admin');
		expect(resolveSafeRedirect('https://evil.com')).toBe('/admin');
		expect(resolveSafeRedirect('http://evil.com/admin')).toBe('/admin');
		expect(resolveSafeRedirect('//evil.com')).toBe('/admin');
		expect(resolveSafeRedirect('/\\evil.com')).toBe('/admin');
		expect(resolveSafeRedirect('javascript:alert(1)')).toBe('/admin');
		expect(resolveSafeRedirect('admin')).toBe('/admin');
		expect(resolveSafeRedirect('/login')).toBe('/admin');
		expect(resolveSafeRedirect('/login/')).toBe('/admin');
		expect(resolveSafeRedirect('/login?redirect=/admin')).toBe('/admin');
		expect(resolveSafeRedirect('/login#form')).toBe('/admin');
	});
});
