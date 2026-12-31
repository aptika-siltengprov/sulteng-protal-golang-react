import { z } from 'zod';
import { RICH_TEXT_MAX_BYTES, getUtf8ByteLength } from '@/lib/rich-text';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_TIMEZONE = 'Asia/Makassar';

export const EVENT_STATUSES = ['draft', 'published', 'cancelled'] as const;
export type EventStatusValue = (typeof EVENT_STATUSES)[number];

export const EVENT_ATTENDANCE_MODES = ['in_person', 'online', 'hybrid'] as const;
export type EventAttendanceModeValue = (typeof EVENT_ATTENDANCE_MODES)[number];

export const EVENT_STATUS_LABELS: Record<EventStatusValue, string> = {
	draft: 'Draft',
	published: 'Published',
	cancelled: 'Cancelled'
};

export const EVENT_ATTENDANCE_MODE_LABELS: Record<EventAttendanceModeValue, string> = {
	in_person: 'In person',
	online: 'Online',
	hybrid: 'Hybrid'
};

export const SULTENG_REGENCIES = [
	'Kabupaten Banggai',
	'Kabupaten Banggai Kepulauan',
	'Kabupaten Banggai Laut',
	'Kabupaten Buol',
	'Kabupaten Donggala',
	'Kabupaten Morowali',
	'Kabupaten Morowali Utara',
	'Kabupaten Parigi Moutong',
	'Kabupaten Poso',
	'Kabupaten Sigi',
	'Kabupaten Tojo Una-Una',
	'Kabupaten Tolitoli',
	'Kota Palu',
	'13 Kabupaten/Kota (Daring)'
] as const;

export interface EventRundownDraft {
	time: string;
	title: string;
	speaker: string;
	note: string;
}

export interface EventSpeakerDraft {
	name: string;
	role: string;
	institution: string;
}

export interface NormalizedEventRundownItem {
	time: string;
	title: string;
	speaker?: string;
	note?: string;
}

export interface NormalizedEventSpeaker {
	name: string;
	role: string;
	institution: string;
}

export function normalizeEventRundown(
	items: readonly EventRundownDraft[]
): NormalizedEventRundownItem[] {
	const result: NormalizedEventRundownItem[] = [];
	for (const item of items) {
		const time = item.time.trim();
		const title = item.title.trim();
		const speaker = item.speaker.trim();
		const note = item.note.trim();
		if (time === '' && title === '' && speaker === '' && note === '') {
			continue;
		}
		const normalized: NormalizedEventRundownItem = { time, title };
		if (speaker !== '') normalized.speaker = speaker;
		if (note !== '') normalized.note = note;
		result.push(normalized);
	}
	return result;
}

export function normalizeEventSpeakers(
	items: readonly EventSpeakerDraft[]
): NormalizedEventSpeaker[] {
	const result: NormalizedEventSpeaker[] = [];
	for (const item of items) {
		const name = item.name.trim();
		const role = item.role.trim();
		const institution = item.institution.trim();
		if (name === '' && role === '' && institution === '') {
			continue;
		}
		result.push({ name, role, institution });
	}
	return result;
}

export function normalizeEventStringList(items: readonly string[]): string[] {
	return items.map((item) => item.trim()).filter((item) => item !== '');
}

export function parseOptionalNonNegativeInt(raw: string): number | null | 'invalid' {
	const trimmed = raw.trim();
	if (trimmed === '') return null;
	if (!/^\d+$/.test(trimmed)) return 'invalid';
	const parsed = Number.parseInt(trimmed, 10);
	if (!Number.isSafeInteger(parsed) || parsed < 0) return 'invalid';
	return parsed;
}

export function parseNonNegativeInt(raw: string): number | 'invalid' {
	return parseOptionalNonNegativeInt(raw) ?? 0;
}

export interface EventDirectorySearch {
	page?: number;
	pageSize?: number;
	search?: string;
	status?: EventStatusValue;
	categoryId?: string;
	attendanceMode?: EventAttendanceModeValue;
	archived?: boolean;
}

function isValidHttpUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

const optionalHttpUrl = z
	.string()
	.trim()
	.refine((val) => val === '' || isValidHttpUrl(val), {
		message: 'Must be a valid http:// or https:// URL.'
	});

const eventRundownDraftSchema = z.object({
	time: z.string(),
	title: z.string(),
	speaker: z.string(),
	note: z.string()
});

const eventSpeakerDraftSchema = z.object({
	name: z.string(),
	role: z.string(),
	institution: z.string()
});

export const eventFormSchema = z
	.object({
		title: z.string().trim().min(1, 'Title is required.'),
		slug: z.string().trim(),
		summary: z.string().trim(),
		description: z.string().trim(),
		startsAt: z.string().trim().min(1, 'Start date and time is required.'),
		endsAt: z.string().trim(),
		isAllDay: z.boolean(),
		timezone: z.string().trim().min(1, 'Timezone is required.'),
		attendanceMode: z.enum(EVENT_ATTENDANCE_MODES),
		venueName: z.string().trim(),
		venueAddress: z.string().trim(),
		onlineUrl: optionalHttpUrl,
		organizer: z.string().trim(),
		coverImageUrl: optionalHttpUrl,
		contactInfo: z.string().trim(),
		registrationUrl: optionalHttpUrl,
		featured: z.boolean(),
		feeLabel: z.string().trim(),
		regency: z.string().trim(),
		imageAlt: z.string().trim(),
		capacity: z.string().trim(),
		registeredCount: z.string().trim(),
		rundown: z.array(eventRundownDraftSchema),
		speakers: z.array(eventSpeakerDraftSchema),
		requirements: z.array(z.string()),
		benefits: z.array(z.string()),
		relatedArticleId: z.string().trim(),
		categoryId: z.string().trim(),
		tagIds: z.array(z.string()),
		status: z.enum(EVENT_STATUSES),
		cancellationReason: z.string().trim()
	})
	.superRefine((values, ctx) => {
		const start = Date.parse(values.startsAt);
		if (getUtf8ByteLength(values.description) > RICH_TEXT_MAX_BYTES) {
			ctx.addIssue({
				code: 'custom',
				path: ['description'],
				message: 'Description must not exceed 256 KB.'
			});
		}
		if (Number.isNaN(start)) {
			ctx.addIssue({
				code: 'custom',
				path: ['startsAt'],
				message: 'Enter a valid start date and time.'
			});
		}
		if (values.endsAt !== '') {
			const end = Date.parse(values.endsAt);
			if (Number.isNaN(end)) {
				ctx.addIssue({
					code: 'custom',
					path: ['endsAt'],
					message: 'Enter a valid end date and time.'
				});
			} else if (!Number.isNaN(start) && end < start) {
				ctx.addIssue({
					code: 'custom',
					path: ['endsAt'],
					message: 'End date and time must be on or after the start.'
				});
			}
		}
		const capacity = parseOptionalNonNegativeInt(values.capacity);
		if (capacity === 'invalid') {
			ctx.addIssue({
				code: 'custom',
				path: ['capacity'],
				message: 'Capacity must be a whole number of 0 or more.'
			});
		}
		const registeredCount = parseNonNegativeInt(values.registeredCount);
		if (registeredCount === 'invalid') {
			ctx.addIssue({
				code: 'custom',
				path: ['registeredCount'],
				message: 'Registered count must be a whole number of 0 or more.'
			});
		}
		if (
			capacity !== null &&
			capacity !== 'invalid' &&
			registeredCount !== 'invalid' &&
			registeredCount > capacity
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['registeredCount'],
				message: 'Registered count cannot exceed capacity.'
			});
		}
		values.rundown.forEach((item, index) => {
			const time = item.time.trim();
			const title = item.title.trim();
			const speaker = item.speaker.trim();
			const note = item.note.trim();
			const hasAny = time !== '' || title !== '' || speaker !== '' || note !== '';
			if (hasAny && (time === '' || title === '')) {
				ctx.addIssue({
					code: 'custom',
					path: ['rundown', index],
					message: 'Rundown item requires both time and title.'
				});
			}
		});
		values.speakers.forEach((item, index) => {
			const name = item.name.trim();
			const role = item.role.trim();
			const institution = item.institution.trim();
			const hasAny = name !== '' || role !== '' || institution !== '';
			if (hasAny && (name === '' || role === '' || institution === '')) {
				ctx.addIssue({
					code: 'custom',
					path: ['speakers', index],
					message: 'Speaker requires name, role, and institution.'
				});
			}
		});
		if (values.status === 'published') {
			if (
				(values.attendanceMode === 'in_person' || values.attendanceMode === 'hybrid') &&
				values.venueName === ''
			) {
				ctx.addIssue({
					code: 'custom',
					path: ['venueName'],
					message: 'Venue name is required to publish an in-person or hybrid event.'
				});
			}
			if (
				(values.attendanceMode === 'online' || values.attendanceMode === 'hybrid') &&
				values.onlineUrl === ''
			) {
				ctx.addIssue({
					code: 'custom',
					path: ['onlineUrl'],
					message: 'Online URL is required to publish an online or hybrid event.'
				});
			}
		}
	});

export type EventFormInput = z.infer<typeof eventFormSchema>;

export type EventFormValidation =
	{ success: true; data: EventFormInput } | { success: false; errors: Record<string, string> };

export function validateEventForm(values: EventFormInput): EventFormValidation {
	const parsed = eventFormSchema.safeParse(values);
	if (parsed.success) return { success: true, data: parsed.data };
	const errors: Record<string, string> = {};
	for (const issue of parsed.error.issues) {
		const key = String(issue.path[0] ?? 'form');
		if (!errors[key]) errors[key] = issue.message;
	}
	return { success: false, errors };
}

function getTimeZoneDateParts(date: Date, timeZone: string) {
	const formatter = new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hourCycle: 'h23'
	});
	const parts: Record<string, string> = {};
	for (const part of formatter.formatToParts(date)) {
		if (part.type !== 'literal') {
			parts[part.type] = part.value;
		}
	}
	return {
		year: Number(parts.year),
		month: Number(parts.month),
		day: Number(parts.day),
		hour: Number(parts.hour === '24' ? '00' : parts.hour),
		minute: Number(parts.minute),
		second: Number(parts.second)
	};
}

function resolveTimeZone(timeZone?: string): string {
	const candidate = timeZone?.trim() || DEFAULT_TIMEZONE;
	try {
		Intl.DateTimeFormat(undefined, { timeZone: candidate });
		return candidate;
	} catch {
		return DEFAULT_TIMEZONE;
	}
}

export function toDateTimeLocalValue(
	iso?: string | null,
	timeZone: string = DEFAULT_TIMEZONE
): string {
	if (!iso) return '';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return '';
	const p = getTimeZoneDateParts(date, resolveTimeZone(timeZone));
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

export function fromDateTimeLocalValue(
	localValue: string,
	timeZone: string = DEFAULT_TIMEZONE
): string {
	const trimmed = localValue.trim();
	if (!trimmed) return '';
	const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
	if (!match) {
		const date = new Date(trimmed);
		return Number.isNaN(date.getTime()) ? trimmed : date.toISOString();
	}
	const [, y, m, d, H, M, S] = match;
	const tz = resolveTimeZone(timeZone);
	const wallUtc = Date.UTC(
		Number(y),
		Number(m) - 1,
		Number(d),
		Number(H),
		Number(M),
		Number(S ?? '0')
	);
	const offsetAt = (instant: number) => {
		const p = getTimeZoneDateParts(new Date(instant), tz);
		return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - instant;
	};
	const firstGuess = wallUtc - offsetAt(wallUtc);
	const finalUtc = wallUtc - offsetAt(firstGuess);
	return new Date(finalUtc).toISOString();
}

export function formatEventSchedule(
	iso: string,
	timeZone: string = DEFAULT_TIMEZONE,
	isAllDay = false
): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	const tz = resolveTimeZone(timeZone);
	if (isAllDay) {
		return new Intl.DateTimeFormat('en-US', {
			timeZone: tz,
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		}).format(date);
	}
	return new Intl.DateTimeFormat('en-US', {
		timeZone: tz,
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).format(date);
}

export function isSlugChangeWarningVisible(
	currentStatus: EventStatusValue | undefined,
	originalSlug: string | undefined,
	draftSlug: string
): boolean {
	if (!originalSlug) return false;
	if (currentStatus !== 'published' && currentStatus !== 'cancelled') return false;
	return draftSlug.trim() !== '' && draftSlug.trim() !== originalSlug;
}
