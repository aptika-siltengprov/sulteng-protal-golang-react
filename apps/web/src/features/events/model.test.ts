import { describe, expect, it } from 'vitest';
import { RICH_TEXT_MAX_BYTES } from '@/lib/rich-text';
import {
	eventFormSchema,
	formatEventSchedule,
	fromDateTimeLocalValue,
	toDateTimeLocalValue
} from './model';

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

describe('eventFormSchema rich text rules', () => {
	const baseValues = {
		title: 'Public Briefing',
		slug: '',
		summary: '',
		description: '',
		startsAt: '2027-06-01T09:00',
		endsAt: '',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'in_person' as const,
		venueName: 'Main Hall',
		venueAddress: '',
		onlineUrl: '',
		organizer: '',
		coverImageUrl: '',
		contactInfo: '',
		registrationUrl: '',
		categoryId: '',
		tagIds: [],
		status: 'draft' as const,
		cancellationReason: ''
	};

	it('rejects description exceeding 256 KB UTF-8 bytes', () => {
		const oversized = `<p>${'a'.repeat(RICH_TEXT_MAX_BYTES)}</p>`;
		const result = eventFormSchema.safeParse({ ...baseValues, description: oversized });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe('Description must not exceed 256 KB.');
		}
	});
});
