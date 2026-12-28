import { describe, expect, it } from 'vitest';
import { formatEventSchedule, fromDateTimeLocalValue, toDateTimeLocalValue } from './model';

describe('event timezone conversions', () => {
	it('converts Asia/Makassar wall-clock time to UTC ISO and back', () => {
		const iso = fromDateTimeLocalValue('2026-12-28T09:00', 'Asia/Makassar');
		expect(iso).toBe('2026-12-28T01:00:00.000Z');
		expect(toDateTimeLocalValue(iso, 'Asia/Makassar')).toBe('2026-12-28T09:00');
	});

	it('converts UTC wall-clock time accurately', () => {
		const iso = fromDateTimeLocalValue('2026-12-28T09:00', 'UTC');
		expect(iso).toBe('2026-12-28T09:00:00.000Z');
		expect(toDateTimeLocalValue(iso, 'UTC')).toBe('2026-12-28T09:00');
	});

	it('handles DST zones accurately', () => {
		const summerIso = fromDateTimeLocalValue('2026-07-01T10:30', 'America/New_York');
		expect(summerIso).toBe('2026-07-01T14:30:00.000Z');
		expect(toDateTimeLocalValue(summerIso, 'America/New_York')).toBe('2026-07-01T10:30');

		const winterIso = fromDateTimeLocalValue('2026-01-15T10:30', 'America/New_York');
		expect(winterIso).toBe('2026-01-15T15:30:00.000Z');
		expect(toDateTimeLocalValue(winterIso, 'America/New_York')).toBe('2026-01-15T10:30');
	});

	it('formats event schedules in the event timezone', () => {
		expect(formatEventSchedule('2026-12-28T01:00:00.000Z', 'Asia/Makassar', false)).toContain(
			'09:00'
		);
		expect(formatEventSchedule('2026-12-28T01:00:00.000Z', 'UTC', false)).toContain('01:00');
		expect(formatEventSchedule('2026-12-28T23:00:00.000Z', 'Asia/Makassar', true)).toContain(
			'Dec 29, 2026'
		);
	});
});
