import { PORTAL_EVENTS, type PortalEvent } from './model.mock';

export type PublicEventTimeframe = 'all' | 'upcoming' | 'past';

export type PublicEventStatusLabel =
	| 'Dibatalkan'
	| 'Selesai'
	| 'Kuota Penuh'
	| 'Kuota Terbatas'
	| 'Pendaftaran Dibuka'
	| 'Terbuka untuk Umum';

export type PublicEventAttendanceMode = 'in_person' | 'online' | 'hybrid';

export const PUBLIC_ATTENDANCE_MODE_LABELS: Record<PublicEventAttendanceMode, string> = {
	in_person: 'Luring',
	online: 'Daring',
	hybrid: 'Hibrida'
};

export interface PublicEventData {
	id: string;
	title: string;
	slug: string;
	summary?: string | null;
	startsAt: string;
	endsAt?: string | null;
	isAllDay: boolean;
	timezone: string;
	attendanceMode: PublicEventAttendanceMode;
	venueName?: string | null;
	venueAddress?: string | null;
	onlineUrl?: string | null;
	organizer?: string | null;
	feeLabel?: string | null;
	regency?: string | null;
	registrationUrl?: string | null;
	featured: boolean;
	capacity?: number | null;
	registeredCount: number;
	status: 'draft' | 'published' | 'cancelled';
}

export interface EventCapacityStats {
	remaining: number;
	percentFilled: number;
	isNearlyFull: boolean;
	isFull: boolean;
}

export function resolveEventSlugFromPath(rawPath: string): string | null {
	const withoutQuery = rawPath.split('?')[0]?.split('#')[0] ?? '';
	const normalized = withoutQuery.trim().replace(/\/+$/, '');
	const match = /^\/acara\/([^/]+)$/i.exec(normalized);
	if (!match?.[1]) return null;
	try {
		return decodeURIComponent(match[1]).trim() || null;
	} catch {
		return match[1].trim() || null;
	}
}

export function computeEventCapacityStats(
	capacity: number,
	registeredCount: number
): EventCapacityStats {
	const safeCap = Math.max(0, Math.floor(capacity));
	const safeReg = Math.max(0, Math.floor(registeredCount));
	if (safeCap === 0) {
		return { remaining: 0, percentFilled: 100, isNearlyFull: false, isFull: true };
	}
	const remaining = Math.max(0, safeCap - safeReg);
	const percentFilled = Math.min(100, Math.round((safeReg / safeCap) * 100));
	return {
		remaining,
		percentFilled,
		isNearlyFull: remaining > 0 && safeReg * 100 >= safeCap * 80,
		isFull: remaining === 0
	};
}

function escapeIcsText(raw: string): string {
	return raw
		.replace(/\\/g, '\\\\')
		.replace(/\r?\n/g, '\\n')
		.replace(/,/g, '\\,')
		.replace(/;/g, '\\;');
}

function formatIsoToIcsUtc(isoDate: string): string {
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return '20270104T003000Z';
	}
	const y = parsed.getUTCFullYear();
	const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
	const d = String(parsed.getUTCDate()).padStart(2, '0');
	const hh = String(parsed.getUTCHours()).padStart(2, '0');
	const mm = String(parsed.getUTCMinutes()).padStart(2, '0');
	const ss = String(parsed.getUTCSeconds()).padStart(2, '0');
	return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function wrapVcalendar(eventLines: readonly string[]): string {
	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//Pemerintah Provinsi Sulawesi Tengah//Portal Acara Resmi//ID',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		'BEGIN:VEVENT',
		...eventLines,
		'END:VEVENT',
		'END:VCALENDAR'
	].join('\r\n');
}

function triggerIcsDownload(filename: string, content: string): void {
	const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildEventIcsContent(
	event: PortalEvent,
	organizerEmail = 'ppid@sultengprov.go.id'
): string {
	const dtStart = formatIsoToIcsUtc(event.isoStart);
	const dtEnd = formatIsoToIcsUtc(event.isoEnd);
	const dtStamp = '20261228T120000Z';
	const uid = `${event.id}@sultengprov.go.id`;
	const location = `${event.locationName}, ${event.address}`;
	const description = [
		event.summary,
		`Penyelenggara: ${event.organizer}`,
		`Format: ${event.format} | Biaya: ${event.feeLabel}`,
		`Info resmi: https://sultengprov.go.id/acara/${event.id}`
	].join('\n');

	return wrapVcalendar([
		`UID:${uid}`,
		`DTSTAMP:${dtStamp}`,
		`DTSTART:${dtStart}`,
		`DTEND:${dtEnd}`,
		`SUMMARY:${escapeIcsText(event.title)}`,
		`LOCATION:${escapeIcsText(location)}`,
		`DESCRIPTION:${escapeIcsText(description)}`,
		`ORGANIZER;CN=${escapeIcsText(event.organizer)}:mailto:${organizerEmail}`
	]);
}

export function resolveEventsByIds(
	eventIds: readonly string[],
	events: readonly PortalEvent[] = PORTAL_EVENTS
): PortalEvent[] {
	const byId = new Map(events.map((ev) => [ev.id.toLowerCase(), ev]));
	const resolved: PortalEvent[] = [];
	for (const id of eventIds) {
		const match = byId.get(id.trim().toLowerCase());
		if (match) {
			resolved.push(match);
		}
	}
	return resolved;
}

export function downloadEventIcs(event: PortalEvent, organizerEmail?: string): void {
	triggerIcsDownload(`${event.id}.ics`, buildEventIcsContent(event, organizerEmail));
}

export function computePublicEventCapacityStats(
	capacity: number | null | undefined,
	registeredCount: number
): EventCapacityStats | null {
	if (capacity === null || capacity === undefined) return null;
	return computeEventCapacityStats(capacity, registeredCount);
}

function isPublicEventPast(event: PublicEventData, now: Date): boolean {
	const endRaw = event.endsAt ?? event.startsAt;
	const endTime = Date.parse(endRaw);
	if (Number.isNaN(endTime)) return false;
	return endTime < now.getTime();
}

export function derivePublicEventStatus(
	event: PublicEventData,
	now: Date = new Date()
): PublicEventStatusLabel {
	if (event.status === 'cancelled') return 'Dibatalkan';
	if (isPublicEventPast(event, now)) return 'Selesai';
	const stats = computePublicEventCapacityStats(event.capacity, event.registeredCount);
	if (stats?.isFull) return 'Kuota Penuh';
	if (stats?.isNearlyFull) return 'Kuota Terbatas';
	if (event.registrationUrl && event.registrationUrl.trim() !== '') {
		return 'Pendaftaran Dibuka';
	}
	return 'Terbuka untuk Umum';
}

export interface PublicEventPresentation {
	display: PublicEventDisplay;
	statusLabel: PublicEventStatusLabel;
	statusMetaLabel: string;
	modeLabel: string;
	location: string | null;
	locationLabel: string;
	capacityStats: EventCapacityStats | null;
	isCancelled: boolean;
	isPast: boolean;
	isFull: boolean;
	hasRegistrationUrl: boolean;
	canRegister: boolean;
}

const STATUS_ONLY_LABELS: readonly PublicEventStatusLabel[] = [
	'Dibatalkan',
	'Selesai',
	'Kuota Penuh'
];

function formatStatusMetaLabel(
	statusLabel: PublicEventStatusLabel,
	capacityStats: EventCapacityStats | null
): string {
	if (!capacityStats || STATUS_ONLY_LABELS.includes(statusLabel)) return statusLabel;
	return `${statusLabel} · Sisa ${capacityStats.remaining} kursi`;
}

export function derivePublicEventPresentation(
	event: PublicEventData,
	now: Date = new Date()
): PublicEventPresentation {
	const statusLabel = derivePublicEventStatus(event, now);
	const capacityStats = computePublicEventCapacityStats(event.capacity, event.registeredCount);
	const isCancelled = event.status === 'cancelled';
	const isPast = statusLabel === 'Selesai';
	const isFull = capacityStats?.isFull ?? false;
	const hasRegistrationUrl = Boolean(event.registrationUrl && event.registrationUrl.trim() !== '');
	const location = formatPublicEventLocation(event);

	return {
		display: formatPublicEventDisplay(event),
		statusLabel,
		statusMetaLabel: formatStatusMetaLabel(statusLabel, capacityStats),
		modeLabel: PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode],
		location,
		locationLabel: location ?? '—',
		capacityStats,
		isCancelled,
		isPast,
		isFull,
		hasRegistrationUrl,
		canRegister: !isCancelled && !isPast && !isFull && hasRegistrationUrl
	};
}

export function formatPublicEventLocation(
	event: Pick<PublicEventData, 'venueName' | 'regency' | 'onlineUrl'>
): string | null {
	return event.venueName ?? event.regency ?? (event.onlineUrl ? 'Daring' : null);
}

export function selectSpotlightEvent<T extends PublicEventData>(
	events: readonly T[],
	now: Date = new Date()
): T | null {
	const upcomingPublished = events
		.filter((ev) => ev.status === 'published' && !isPublicEventPast(ev, now))
		.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
	return upcomingPublished.find((ev) => ev.featured) ?? upcomingPublished[0] ?? null;
}

export function truncateEventBreadcrumb(slug: string, maxLength = 36): string {
	const trimmed = slug.trim();
	if (trimmed.length <= maxLength) return trimmed;
	return `${trimmed.slice(0, maxLength).trimEnd()}…`;
}

function resolveDisplayTimeZone(timeZone?: string): string {
	const candidate = timeZone?.trim() || 'Asia/Makassar';
	try {
		Intl.DateTimeFormat(undefined, { timeZone: candidate });
		return candidate;
	} catch {
		return 'Asia/Makassar';
	}
}

export interface PublicEventDisplay {
	dayNumber: string;
	monthShort: string;
	year: string;
	dateRangeLabel: string;
	timeRangeLabel: string;
}

export function formatPublicEventDisplay(event: PublicEventData): PublicEventDisplay {
	const tz = resolveDisplayTimeZone(event.timezone);
	const start = new Date(event.startsAt);
	if (Number.isNaN(start.getTime())) {
		return {
			dayNumber: '--',
			monthShort: '---',
			year: '----',
			dateRangeLabel: event.startsAt,
			timeRangeLabel: event.isAllDay ? 'Sepanjang hari' : ''
		};
	}

	const dayNumber = new Intl.DateTimeFormat('id-ID', { timeZone: tz, day: '2-digit' }).format(
		start
	);
	const monthShort = new Intl.DateTimeFormat('id-ID', { timeZone: tz, month: 'short' })
		.format(start)
		.toUpperCase();
	const year = new Intl.DateTimeFormat('id-ID', { timeZone: tz, year: 'numeric' }).format(start);

	const dateFmt = new Intl.DateTimeFormat('id-ID', {
		timeZone: tz,
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
	const timeFmt = new Intl.DateTimeFormat('id-ID', {
		timeZone: tz,
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	});

	const end = event.endsAt ? new Date(event.endsAt) : null;
	const hasValidEnd = end !== null && !Number.isNaN(end.getTime());
	const startDateStr = dateFmt.format(start);
	const endDateStr = hasValidEnd ? dateFmt.format(end) : startDateStr;
	const dateRangeLabel =
		hasValidEnd && endDateStr !== startDateStr ? `${startDateStr} – ${endDateStr}` : startDateStr;

	const tzLabel = tz === 'Asia/Makassar' ? 'WITA' : tz === 'Asia/Jakarta' ? 'WIB' : tz;
	const timeRangeLabel = event.isAllDay
		? 'Sepanjang hari'
		: hasValidEnd
			? `${timeFmt.format(start)}–${timeFmt.format(end)} ${tzLabel}`
			: `${timeFmt.format(start)} ${tzLabel}`;

	return { dayNumber, monthShort, year, dateRangeLabel, timeRangeLabel };
}

function formatDateToIcsDate(isoDate: string, timeZone?: string): string {
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return '19700101';
	}
	const tz = resolveDisplayTimeZone(timeZone);
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone: tz,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(parsed);
	const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
	const month = parts.find((part) => part.type === 'month')?.value ?? '01';
	const day = parts.find((part) => part.type === 'day')?.value ?? '01';
	return `${year}${month}${day}`;
}

function addDaysToIcsDate(icsDate: string, days: number): string {
	const shifted = new Date(
		Date.UTC(
			Number(icsDate.slice(0, 4)),
			Number(icsDate.slice(4, 6)) - 1,
			Number(icsDate.slice(6, 8)) + days
		)
	);
	const y = shifted.getUTCFullYear();
	const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
	const d = String(shifted.getUTCDate()).padStart(2, '0');
	return `${y}${m}${d}`;
}

export function buildPublicEventIcsContent(
	event: PublicEventData,
	organizerEmail = 'ppid@sultengprov.go.id',
	now: Date = new Date()
): string {
	const dtStamp = formatIsoToIcsUtc(now.toISOString());
	const uid = `${event.slug}@sultengprov.go.id`;
	const modeLabel = PUBLIC_ATTENDANCE_MODE_LABELS[event.attendanceMode];
	const locationParts = [event.venueName, event.venueAddress].filter((part): part is string =>
		Boolean(part && part.trim() !== '')
	);
	const location = locationParts.join(', ') || event.onlineUrl || '';
	const organizer = event.organizer?.trim() || 'Pemerintah Provinsi Sulawesi Tengah';
	const descriptionLines = [
		event.summary?.trim() || '',
		`Penyelenggara: ${organizer}`,
		`Format: ${modeLabel}${event.feeLabel ? ` | Biaya: ${event.feeLabel}` : ''}`,
		`Info resmi: https://sultengprov.go.id/acara/${event.slug}`
	].filter(Boolean);

	const lines = [`UID:${uid}`, `DTSTAMP:${dtStamp}`];

	if (event.isAllDay) {
		lines.push(`DTSTART;VALUE=DATE:${formatDateToIcsDate(event.startsAt, event.timezone)}`);
		if (event.endsAt) {
			const inclusiveEnd = formatDateToIcsDate(event.endsAt, event.timezone);
			lines.push(`DTEND;VALUE=DATE:${addDaysToIcsDate(inclusiveEnd, 1)}`);
		}
	} else {
		lines.push(`DTSTART:${formatIsoToIcsUtc(event.startsAt)}`);
		if (event.endsAt) {
			lines.push(`DTEND:${formatIsoToIcsUtc(event.endsAt)}`);
		}
	}

	lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
	if (location) {
		lines.push(`LOCATION:${escapeIcsText(location)}`);
	}
	lines.push(
		`DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
		`ORGANIZER;CN=${escapeIcsText(organizer)}:mailto:${organizerEmail}`
	);

	return wrapVcalendar(lines);
}

export function downloadPublicEventIcs(
	event: PublicEventData,
	organizerEmail?: string,
	now?: Date
): void {
	triggerIcsDownload(`${event.slug}.ics`, buildPublicEventIcsContent(event, organizerEmail, now));
}
