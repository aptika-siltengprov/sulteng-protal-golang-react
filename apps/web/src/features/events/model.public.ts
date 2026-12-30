import {
	PORTAL_EVENTS,
	type EventCategory,
	type EventFormat,
	type PortalEvent
} from './model.mock';

export type EventTimeFilter = 'Semua Jadwal' | 'Mendatang' | 'Kuota Terbuka';

export interface EventRegistrationFormValues {
	fullName: string;
	email: string;
	phone: string;
	regency: string;
	organization: string;
	attendanceMode: 'Luring' | 'Daring';
	notes?: string;
}

export interface EventRegistrationFormErrors {
	fullName?: string;
	email?: string;
	phone?: string;
	regency?: string;
}

export interface EventRegistrationRecord {
	code: string;
	eventId: string;
	eventTitle: string;
	fullName: string;
	email: string;
	phone: string;
	regency: string;
	organization: string;
	attendanceMode: 'Luring' | 'Daring';
	submittedAt: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{9,18}$/;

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

export function filterEvents(
	events: readonly PortalEvent[],
	category: EventCategory,
	format: EventFormat,
	rawQuery = '',
	timeFilter: EventTimeFilter = 'Semua Jadwal'
): PortalEvent[] {
	const q = rawQuery.trim().toLowerCase();
	return events.filter((event) => {
		const categoryMatch = category === 'Semua Acara' || event.category === category;
		if (!categoryMatch) return false;

		const formatMatch = format === 'Semua Format' || event.format === format;
		if (!formatMatch) return false;

		if (timeFilter === 'Mendatang' && event.status === 'Selesai') {
			return false;
		}
		if (
			timeFilter === 'Kuota Terbuka' &&
			event.status !== 'Pendaftaran Dibuka' &&
			event.status !== 'Terbuka untuk Umum'
		) {
			return false;
		}

		if (!q) return true;

		const haystack = [
			event.code,
			event.title,
			event.category,
			event.format,
			event.locationName,
			event.regency,
			event.organizer,
			event.summary,
			event.dateRangeLabel,
			...event.tags,
			...event.speakers.map((s) => `${s.name} ${s.institution}`)
		]
			.join(' ')
			.toLowerCase();

		return haystack.includes(q);
	});
}

export function computeEventCapacityStats(
	capacity: number,
	registeredCount: number
): { remaining: number; percentFilled: number; isNearlyFull: boolean; isFull: boolean } {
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
		isNearlyFull: remaining > 0 && percentFilled >= 80,
		isFull: remaining === 0
	};
}

export function validateEventRegistration(
	values: EventRegistrationFormValues
): EventRegistrationFormErrors {
	const errors: EventRegistrationFormErrors = {};

	if (values.fullName.trim().length < 3) {
		errors.fullName = 'Masukkan nama lengkap peserta minimal 3 karakter.';
	}

	if (!EMAIL_REGEX.test(values.email.trim())) {
		errors.email = 'Masukkan alamat email aktif untuk pengiriman konfirmasi acara.';
	}

	if (!PHONE_REGEX.test(values.phone.trim())) {
		errors.phone = 'Masukkan nomor telepon / WhatsApp aktif (9–18 digit).';
	}

	if (values.regency.trim().length < 3) {
		errors.regency = 'Pilih atau tuliskan asal Kabupaten/Kota peserta.';
	}

	return errors;
}

export function generateEventRegistrationCode(eventCode: string, sequenceOffset: number): string {
	const suffix = eventCode.replace(/[^0-9]/g, '').slice(-2) || '01';
	const seq = 101 + Math.max(0, sequenceOffset);
	return `EV-2027-${suffix}-${String(seq).padStart(4, '0')}`;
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

	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//Pemerintah Provinsi Sulawesi Tengah//Portal Acara Resmi//ID',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		'BEGIN:VEVENT',
		`UID:${uid}`,
		`DTSTAMP:${dtStamp}`,
		`DTSTART:${dtStart}`,
		`DTEND:${dtEnd}`,
		`SUMMARY:${escapeIcsText(event.title)}`,
		`LOCATION:${escapeIcsText(location)}`,
		`DESCRIPTION:${escapeIcsText(description)}`,
		`ORGANIZER;CN=${escapeIcsText(event.organizer)}:mailto:${organizerEmail}`,
		'END:VEVENT',
		'END:VCALENDAR'
	].join('\r\n');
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
	const ics = buildEventIcsContent(event, organizerEmail);
	const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `${event.id}.ics`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
