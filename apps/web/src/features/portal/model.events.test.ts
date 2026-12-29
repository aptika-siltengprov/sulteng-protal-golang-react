import { describe, expect, it } from 'vitest';
import {
	buildEventIcsContent,
	computeEventCapacityStats,
	filterEvents,
	generateEventRegistrationCode,
	resolveEventsByIds,
	resolveEventSlugFromPath,
	validateEventRegistration
} from './model.events';
import { PORTAL_EVENTS } from './model.events-data';

describe('portal events model', () => {
	it('parses /acara/:slug cleanly and ignores index or unrelated routes', () => {
		expect(resolveEventSlugFromPath('/acara/agenda-digital-marketing')).toBe(
			'agenda-digital-marketing'
		);
		expect(resolveEventSlugFromPath('/acara/agenda-konsultasi-raperda/')).toBe(
			'agenda-konsultasi-raperda'
		);
		expect(resolveEventSlugFromPath('/acara/agenda-temu-bisnis?utm=fb#top')).toBe(
			'agenda-temu-bisnis'
		);
		expect(resolveEventSlugFromPath('/acara')).toBeNull();
		expect(resolveEventSlugFromPath('/acara/')).toBeNull();
		expect(resolveEventSlugFromPath('/berita/rakor-koperasi-desa-2026')).toBeNull();
		expect(resolveEventSlugFromPath('/')).toBeNull();
	});

	it('filters events by category, format, query, and time status', () => {
		const all = filterEvents(PORTAL_EVENTS, 'Semua Acara', 'Semua Format');
		expect(all).toHaveLength(PORTAL_EVENTS.length);

		const hybrid = filterEvents(PORTAL_EVENTS, 'Semua Acara', 'Hibrida');
		expect(hybrid.length).toBeGreaterThanOrEqual(2);
		expect(hybrid.every((ev) => ev.format === 'Hibrida')).toBe(true);

		const forum = filterEvents(PORTAL_EVENTS, 'Forum & Uji Publik', 'Semua Format');
		expect(forum).toHaveLength(1);
		expect(forum[0]?.id).toBe('agenda-konsultasi-raperda');

		const byQuery = filterEvents(PORTAL_EVENTS, 'Semua Acara', 'Semua Format', 'Donggala');
		expect(byQuery).toHaveLength(1);
		expect(byQuery[0]?.id).toBe('agenda-temu-bisnis');

		const openQuota = filterEvents(
			PORTAL_EVENTS,
			'Semua Acara',
			'Semua Format',
			'',
			'Kuota Terbuka'
		);
		expect(
			openQuota.every(
				(ev) => ev.status === 'Pendaftaran Dibuka' || ev.status === 'Terbuka untuk Umum'
			)
		).toBe(true);
	});

	it('computes capacity stats safely with bounds', () => {
		expect(computeEventCapacityStats(100, 85)).toEqual({
			remaining: 15,
			percentFilled: 85,
			isNearlyFull: true,
			isFull: false
		});

		expect(computeEventCapacityStats(50, 75)).toEqual({
			remaining: 0,
			percentFilled: 100,
			isNearlyFull: false,
			isFull: true
		});

		expect(computeEventCapacityStats(0, 0).isFull).toBe(true);
	});

	it('validates registration forms and generates deterministic codes', () => {
		const invalid = validateEventRegistration({
			fullName: 'A',
			email: 'bukan-email',
			phone: '123',
			regency: '',
			organization: '',
			attendanceMode: 'Luring'
		});
		expect(invalid.fullName).toBeTruthy();
		expect(invalid.email).toBeTruthy();
		expect(invalid.phone).toBeTruthy();
		expect(invalid.regency).toBeTruthy();

		const valid = validateEventRegistration({
			fullName: 'Siti Aminah',
			email: 'siti@example.go.id',
			phone: '081234567890',
			regency: 'Kota Palu',
			organization: 'Koperasi Tani',
			attendanceMode: 'Hibrida' as 'Luring'
		});
		expect(valid).toEqual({});

		expect(generateEventRegistrationCode('ACARA-2027-01', 0)).toBe('EV-2027-01-0101');
		expect(generateEventRegistrationCode('ACARA-2027-04', 2)).toBe('EV-2027-04-0103');
	});

	it('builds RFC 5545 .ics calendar invitations and resolves event IDs in order', () => {
		const event = PORTAL_EVENTS[0]!;
		const ics = buildEventIcsContent(event);
		expect(ics).toMatch(/BEGIN:VCALENDAR/);
		expect(ics).toMatch(/BEGIN:VEVENT/);
		expect(ics).toMatch(new RegExp(`UID:${event.id}@sultengprov\\.go\\.id`));
		expect(ics).toMatch(/END:VCALENDAR/);

		const resolved = resolveEventsByIds([
			'agenda-temu-bisnis',
			'unknown-id',
			'agenda-digital-marketing'
		]);
		expect(resolved.map((ev) => ev.id)).toEqual(['agenda-temu-bisnis', 'agenda-digital-marketing']);
	});
});
