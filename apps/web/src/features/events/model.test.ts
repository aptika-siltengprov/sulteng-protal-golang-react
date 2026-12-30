import { describe, expect, it } from 'vitest';
import { RICH_TEXT_MAX_BYTES } from '@/lib/rich-text';
import {
	SULTENG_REGENCIES,
	eventFormSchema,
	formatEventSchedule,
	fromDateTimeLocalValue,
	normalizeEventRundown,
	normalizeEventSpeakers,
	normalizeEventStringList,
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
		featured: false,
		feeLabel: '',
		regency: '',
		imageAlt: '',
		capacity: '',
		registeredCount: '0',
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: '',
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

	it('validates capacity and registeredCount bounds', () => {
		expect(
			eventFormSchema.safeParse({ ...baseValues, capacity: '', registeredCount: '25' }).success
		).toBe(true);
		expect(
			eventFormSchema.safeParse({ ...baseValues, capacity: '0', registeredCount: '0' }).success
		).toBe(true);
		expect(
			eventFormSchema.safeParse({ ...baseValues, capacity: '10', registeredCount: '10' }).success
		).toBe(true);

		const negativeCapacity = eventFormSchema.safeParse({
			...baseValues,
			capacity: '-1',
			registeredCount: '0'
		});
		expect(negativeCapacity.success).toBe(false);

		const negativeRegistered = eventFormSchema.safeParse({
			...baseValues,
			capacity: '10',
			registeredCount: '-1'
		});
		expect(negativeRegistered.success).toBe(false);

		const exceedsCapacity = eventFormSchema.safeParse({
			...baseValues,
			capacity: '10',
			registeredCount: '11'
		});
		expect(exceedsCapacity.success).toBe(false);
		if (!exceedsCapacity.success) {
			expect(exceedsCapacity.error.issues[0]?.path[0]).toBe('registeredCount');
		}
	});

	it('normalizes and trims rundown, speakers, and string lists', () => {
		expect(
			normalizeEventRundown([
				{ time: ' 09:00 ', title: ' Opening ', speaker: '  ', note: ' Main hall ' },
				{ time: '   ', title: '   ', speaker: '', note: '' }
			])
		).toEqual([{ time: '09:00', title: 'Opening', note: 'Main hall' }]);

		expect(
			normalizeEventSpeakers([
				{ name: ' Budi ', role: ' Keynote ', institution: ' Diskominfo ' },
				{ name: '', role: ' ', institution: '' }
			])
		).toEqual([{ name: 'Budi', role: 'Keynote', institution: 'Diskominfo' }]);

		expect(normalizeEventStringList([' Certificate ', '', '  Lunch  ', '   '])).toEqual([
			'Certificate',
			'Lunch'
		]);
	});

	it('rejects partially filled rundown and speaker rows while allowing blank rows', () => {
		expect(
			eventFormSchema.safeParse({
				...baseValues,
				rundown: [{ time: '', title: '', speaker: '', note: '' }],
				speakers: [{ name: '', role: '', institution: '' }]
			}).success
		).toBe(true);

		const partialRundown = eventFormSchema.safeParse({
			...baseValues,
			rundown: [{ time: '09:00', title: '   ', speaker: '', note: '' }]
		});
		expect(partialRundown.success).toBe(false);
		if (!partialRundown.success) {
			expect(partialRundown.error.issues[0]?.path).toEqual(['rundown', 0]);
			expect(partialRundown.error.issues[0]?.message).toBe(
				'Rundown item requires both time and title.'
			);
		}

		const partialSpeaker = eventFormSchema.safeParse({
			...baseValues,
			speakers: [{ name: 'Budi', role: '', institution: 'Diskominfo' }]
		});
		expect(partialSpeaker.success).toBe(false);
		if (!partialSpeaker.success) {
			expect(partialSpeaker.error.issues[0]?.path).toEqual(['speakers', 0]);
			expect(partialSpeaker.error.issues[0]?.message).toBe(
				'Speaker requires name, role, and institution.'
			);
		}
	});

	it('includes all 13 regencies/cities and the online option', () => {
		expect(SULTENG_REGENCIES).toHaveLength(14);
		expect(SULTENG_REGENCIES).toContain('Kota Palu');
		expect(SULTENG_REGENCIES).toContain('13 Kabupaten/Kota (Daring)');
	});
});
