import { describe, expect, it } from 'vitest';
import {
	buildEventIcsContent,
	buildPublicEventIcsContent,
	computeEventCapacityStats,
	computePublicEventCapacityStats,
	derivePublicEventPresentation,
	derivePublicEventStatus,
	resolveEventsByIds,
	resolveEventSlugFromPath,
	selectSpotlightEvent,
	truncateEventBreadcrumb
} from './model.public';
import { PORTAL_EVENTS } from './model.mock';
import type { PortalEvent } from './queries';

function makeApiEvent(overrides: Partial<PortalEvent> = {}): PortalEvent {
	return {
		id: '11111111-1111-1111-1111-111111111111',
		title: 'Workshop UMKM Sulawesi Tengah',
		slug: 'workshop-umkm-sulteng',
		summary: 'Pelatihan pemasaran digital gratis bagi pelaku UMKM.',
		description: '<p>Deskripsi resmi acara.</p>',
		startsAt: '2027-02-10T01:00:00Z',
		endsAt: '2027-02-10T05:00:00Z',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'hybrid',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
		onlineUrl: 'https://zoom.us/j/123456',
		organizer: 'Dinas Koperasi & UMKM Sulteng',
		coverImageUrl: '/images/gov_event.jpg',
		contactInfo: 'Bidang Pemberdayaan · 0812-0000-1111',
		registrationUrl: 'https://daftar.sultengprov.go.id/umkm',
		featured: false,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: null,
		capacity: 100,
		registeredCount: 20,
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: null,
		relatedArticle: null,
		categoryId: null,
		tags: [],
		status: 'published',
		publishedAt: '2026-12-20T00:00:00Z',
		cancelledAt: null,
		cancellationReason: null,
		archivedAt: null,
		createdAt: '2026-12-20T00:00:00Z',
		updatedAt: '2026-12-20T00:00:00Z',
		...overrides
	};
}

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

	it('flags nearly full from the exact ratio rather than the rounded percent', () => {
		expect(computeEventCapacityStats(200, 159)).toMatchObject({
			percentFilled: 80,
			isNearlyFull: false
		});
		expect(computeEventCapacityStats(200, 160).isNearlyFull).toBe(true);
		expect(computeEventCapacityStats(100, 79).isNearlyFull).toBe(false);
		expect(computeEventCapacityStats(100, 80).isNearlyFull).toBe(true);
		expect(computeEventCapacityStats(100, 100).isNearlyFull).toBe(false);
	});

	it('keeps derived status consistent with the exact nearly-full threshold', () => {
		const now = new Date('2027-01-15T00:00:00Z');
		const base = { registrationUrl: 'https://example.com', capacity: 200 };
		expect(derivePublicEventStatus(makeApiEvent({ ...base, registeredCount: 159 }), now)).toBe(
			'Pendaftaran Dibuka'
		);
		expect(derivePublicEventStatus(makeApiEvent({ ...base, registeredCount: 160 }), now)).toBe(
			'Kuota Terbatas'
		);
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

	it('derives public event status badge precedence accurately', () => {
		const now = new Date('2027-01-15T00:00:00Z');

		expect(
			derivePublicEventStatus(
				makeApiEvent({ status: 'cancelled', endsAt: '2026-01-01T00:00:00Z' }),
				now
			)
		).toBe('Dibatalkan');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					status: 'published',
					startsAt: '2027-01-01T00:00:00Z',
					endsAt: '2027-01-02T00:00:00Z',
					capacity: 100,
					registeredCount: 100
				}),
				now
			)
		).toBe('Selesai');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					status: 'published',
					startsAt: '2027-01-01T00:00:00Z',
					endsAt: null
				}),
				now
			)
		).toBe('Selesai');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					capacity: 50,
					registeredCount: 50,
					registrationUrl: 'https://example.com'
				}),
				now
			)
		).toBe('Kuota Penuh');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					capacity: 100,
					registeredCount: 80,
					registrationUrl: 'https://example.com'
				}),
				now
			)
		).toBe('Kuota Terbatas');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					capacity: 100,
					registeredCount: 79,
					registrationUrl: 'https://example.com'
				}),
				now
			)
		).toBe('Pendaftaran Dibuka');

		expect(
			derivePublicEventStatus(
				makeApiEvent({
					capacity: null,
					registeredCount: 0,
					registrationUrl: null
				}),
				now
			)
		).toBe('Terbuka untuk Umum');
	});

	it('returns null capacity stats when capacity is null', () => {
		expect(computePublicEventCapacityStats(null, 10)).toBeNull();
		expect(computePublicEventCapacityStats(100, 80)).toEqual({
			remaining: 20,
			percentFilled: 80,
			isNearlyFull: true,
			isFull: false
		});
	});

	it('selects nearest upcoming featured published event, falling back to nearest upcoming published event', () => {
		const now = new Date('2027-01-15T00:00:00Z');
		const pastFeatured = makeApiEvent({
			id: 'past-featured',
			featured: true,
			startsAt: '2027-01-01T00:00:00Z',
			endsAt: '2027-01-02T00:00:00Z'
		});
		const cancelledFeatured = makeApiEvent({
			id: 'cancelled-featured',
			status: 'cancelled',
			featured: true,
			startsAt: '2027-01-20T00:00:00Z'
		});
		const soonRegular = makeApiEvent({
			id: 'soon-regular',
			featured: false,
			startsAt: '2027-01-25T00:00:00Z'
		});
		const laterFeatured = makeApiEvent({
			id: 'later-featured',
			featured: true,
			startsAt: '2027-02-05T00:00:00Z'
		});
		const evenLaterFeatured = makeApiEvent({
			id: 'even-later-featured',
			featured: true,
			startsAt: '2027-03-01T00:00:00Z'
		});

		expect(
			selectSpotlightEvent(
				[pastFeatured, cancelledFeatured, soonRegular, evenLaterFeatured, laterFeatured],
				now
			)?.id
		).toBe('later-featured');

		const laterRegular = makeApiEvent({
			id: 'later-regular',
			featured: false,
			startsAt: '2027-02-10T00:00:00Z'
		});
		expect(
			selectSpotlightEvent([pastFeatured, cancelledFeatured, laterRegular, soonRegular], now)?.id
		).toBe('soon-regular');

		expect(selectSpotlightEvent([pastFeatured, cancelledFeatured], now)).toBeNull();
	});

	it('truncates long event slugs for breadcrumbs with ellipsis', () => {
		expect(truncateEventBreadcrumb('workshop-umkm')).toBe('workshop-umkm');
		const longSlug =
			'forum-konsultasi-publik-rancangan-peraturan-daerah-provinsi-sulawesi-tengah-2027';
		const truncated = truncateEventBreadcrumb(longSlug, 32);
		expect(truncated.endsWith('…')).toBe(true);
		expect(truncated.length).toBeLessThanOrEqual(33);
	});

	it('formats public .ics with VALUE=DATE for isAllDay, optional endsAt, and dynamic DTSTAMP', () => {
		const stampNow = new Date('2027-01-05T08:30:15Z');
		const allDay = makeApiEvent({
			slug: 'festival-danau-poso',
			startsAt: '2027-08-15T00:00:00Z',
			endsAt: '2027-08-17T00:00:00Z',
			isAllDay: true
		});
		const allDayIcs = buildPublicEventIcsContent(allDay, 'ppid@sultengprov.go.id', stampNow);
		expect(allDayIcs).toContain('DTSTAMP:20270105T083015Z');
		expect(allDayIcs).toContain('DTSTART;VALUE=DATE:20270815');
		expect(allDayIcs).toContain('DTEND;VALUE=DATE:20270818');
		expect(allDayIcs).toContain('UID:festival-danau-poso@sultengprov.go.id');

		const noEnd = makeApiEvent({
			slug: 'klinik-oss',
			startsAt: '2027-03-01T02:00:00Z',
			endsAt: null,
			isAllDay: false
		});
		const noEndIcs = buildPublicEventIcsContent(noEnd, 'ppid@sultengprov.go.id', stampNow);
		expect(noEndIcs).toContain('DTSTAMP:20270105T083015Z');
		expect(noEndIcs).toContain('DTSTART:20270301T020000Z');
		expect(noEndIcs).not.toContain('DTEND');
	});

	it('formats all-day .ics VALUE=DATE in the event timezone instead of UTC', () => {
		const stampNow = new Date('2027-01-05T08:30:15Z');
		const witaAllDay = makeApiEvent({
			slug: 'hari-jadi-sulteng',
			timezone: 'Asia/Makassar',
			startsAt: '2027-01-15T00:00:00+08:00',
			endsAt: '2027-01-16T00:00:00+08:00',
			isAllDay: true
		});
		const ics = buildPublicEventIcsContent(witaAllDay, 'ppid@sultengprov.go.id', stampNow);
		expect(ics).toContain('DTSTART;VALUE=DATE:20270115');
		expect(ics).toContain('DTEND;VALUE=DATE:20270117');
	});

	it('emits an exclusive all-day DTEND one day after the inclusive end date', () => {
		const stampNow = new Date('2027-01-05T08:30:15Z');
		const build = (overrides: Partial<PortalEvent>) =>
			buildPublicEventIcsContent(
				makeApiEvent({ timezone: 'Asia/Makassar', isAllDay: true, ...overrides }),
				'ppid@sultengprov.go.id',
				stampNow
			);

		const singleDay = build({
			startsAt: '2027-03-10T00:00:00+08:00',
			endsAt: '2027-03-10T23:59:00+08:00'
		});
		expect(singleDay).toContain('DTSTART;VALUE=DATE:20270310');
		expect(singleDay).toContain('DTEND;VALUE=DATE:20270311');

		const monthRollover = build({
			startsAt: '2027-01-30T00:00:00+08:00',
			endsAt: '2027-01-31T23:59:00+08:00'
		});
		expect(monthRollover).toContain('DTSTART;VALUE=DATE:20270130');
		expect(monthRollover).toContain('DTEND;VALUE=DATE:20270201');

		const yearRollover = build({
			startsAt: '2027-12-30T00:00:00+08:00',
			endsAt: '2027-12-31T00:00:00+08:00'
		});
		expect(yearRollover).toContain('DTEND;VALUE=DATE:20280101');

		const noEnd = build({ startsAt: '2027-03-10T00:00:00+08:00', endsAt: null });
		expect(noEnd).toContain('DTSTART;VALUE=DATE:20270310');
		expect(noEnd).not.toContain('DTEND');
	});

	it('builds one presentation view-model with display, labels, and status meta', () => {
		const now = new Date('2027-01-15T00:00:00Z');
		const open = derivePublicEventPresentation(
			makeApiEvent({ capacity: 100, registeredCount: 20, startsAt: '2027-02-10T01:00:00Z' }),
			now
		);
		expect(open.modeLabel).toBe('Hibrida');
		expect(open.location).toBe('Gedung Pogombo');
		expect(open.display.dayNumber).toBe('10');
		expect(open.statusMetaLabel).toBe('Pendaftaran Dibuka · Sisa 80 kursi');

		const full = derivePublicEventPresentation(
			makeApiEvent({ capacity: 50, registeredCount: 50 }),
			now
		);
		expect(full.statusMetaLabel).toBe('Kuota Penuh');

		const cancelled = derivePublicEventPresentation(makeApiEvent({ status: 'cancelled' }), now);
		expect(cancelled.statusMetaLabel).toBe('Dibatalkan');

		const noVenue = derivePublicEventPresentation(
			makeApiEvent({ venueName: null, regency: null, onlineUrl: null, capacity: null }),
			now
		);
		expect(noVenue.location).toBeNull();
		expect(noVenue.locationLabel).toBe('—');
		expect(noVenue.statusMetaLabel).toBe(noVenue.statusLabel);
	});
});
