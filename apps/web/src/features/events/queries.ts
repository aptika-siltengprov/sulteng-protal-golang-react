import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import {
	DEFAULT_TIMEZONE,
	fromDateTimeLocalValue,
	normalizeEventRundown,
	normalizeEventSpeakers,
	normalizeEventStringList,
	parseNonNegativeInt,
	parseOptionalNonNegativeInt,
	toDateTimeLocalValue,
	type EventFormInput
} from './model';

export type PortalEvent = components['schemas']['Event'];
export type EventListResponse = components['schemas']['EventListResponse'];
export type EventStatus = components['schemas']['EventStatus'];
export type EventAttendanceMode = components['schemas']['EventAttendanceMode'];
export type EventTimeframe = components['schemas']['EventTimeframe'];
export type EventTaxonomyRef = components['schemas']['EventTaxonomyRef'];
export type EventRundownItem = components['schemas']['EventRundownItem'];
export type EventSpeaker = components['schemas']['EventSpeaker'];
export type EventRelatedArticleRef = components['schemas']['EventRelatedArticleRef'];
export type PublicEventCategory = components['schemas']['Category'];
export type PublicEventCategoryListResponse = components['schemas']['CategoryListResponse'];
export type AdjustEventRegisteredCountRequest =
	components['schemas']['AdjustEventRegisteredCountRequest'];
export type CreateEventRequest = components['schemas']['CreateEventRequest'];
export type UpdateEventRequest = components['schemas']['UpdateEventRequest'];

export interface ListEventsParams {
	search?: string;
	status?: EventStatus;
	categoryId?: string;
	attendanceMode?: EventAttendanceMode;
	archived?: boolean;
	page?: number;
	pageSize?: number;
}

export interface ListPublicEventsParams {
	search?: string;
	categorySlug?: string;
	tagSlug?: string;
	attendanceMode?: EventAttendanceMode;
	timeframe?: EventTimeframe;
	page?: number;
	pageSize?: number;
}

export const eventKeys = {
	all: ['events'] as const,
	lists: () => [...eventKeys.all, 'list'] as const,
	list: (params: ListEventsParams) => [...eventKeys.lists(), params] as const,
	details: () => [...eventKeys.all, 'detail'] as const,
	detail: (id: string) => [...eventKeys.details(), id] as const,
	relatedArticles: () => [...eventKeys.all, 'related-articles'] as const,
	publicAll: () => [...eventKeys.all, 'public'] as const,
	publicLists: () => [...eventKeys.publicAll(), 'list'] as const,
	publicList: (params: ListPublicEventsParams) => [...eventKeys.publicLists(), params] as const,
	publicDetails: () => [...eventKeys.publicAll(), 'detail'] as const,
	publicDetail: (slug: string) => [...eventKeys.publicDetails(), slug] as const,
	publicCategories: () => [...eventKeys.publicAll(), 'categories'] as const
};

export class EventApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'EventApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new EventApiError('Unable to reach the server. Please try again.', 0);
	}
}

function toEventApiError(error: unknown, status: number, fallback: string): EventApiError {
	const problem = error as (ProblemDetailsLike & { type?: string }) | undefined;
	return new EventApiError(
		extractProblemMessage(problem, fallback),
		status,
		problem?.type,
		problem?.title
	);
}

function unwrapEventResponse<T>(
	result: { data?: T; error?: unknown; response: Response },
	fallback: string
): T {
	if (result.error || !result.data) {
		throw toEventApiError(result.error, result.response.status, fallback);
	}
	return result.data;
}

export function listEventsQueryOptions(
	params: ListEventsParams,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.list(params),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/events', {
					params: {
						query: {
							search: params.search || undefined,
							status: params.status || undefined,
							categoryId: params.categoryId || undefined,
							attendanceMode: params.attendanceMode || undefined,
							archived: params.archived ?? false,
							page: params.page ?? 1,
							pageSize: params.pageSize ?? 10
						}
					}
				})
			);
			return unwrapEventResponse(res, 'Failed to load events.');
		}
	});
}

export function getEventQueryOptions(
	id: string,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.detail(id),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/events/{id}', {
					params: { path: { id } }
				})
			);
			return unwrapEventResponse(res, 'Failed to load event.');
		}
	});
}

export function createEventMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: CreateEventRequest) => {
			const res = await sendRequest(() => client.POST('/events', { body }));
			return unwrapEventResponse(res, 'Failed to create event.');
		}
	});
}

export function updateEventMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({ id, body }: { id: string; body: UpdateEventRequest }) => {
			const res = await sendRequest(() =>
				client.PATCH('/events/{id}', { params: { path: { id } }, body })
			);
			return unwrapEventResponse(res, 'Failed to update event.');
		}
	});
}

export function archiveEventMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string) => {
			const res = await sendRequest(() =>
				client.POST('/events/{id}/archive', { params: { path: { id } } })
			);
			return unwrapEventResponse(res, 'Failed to archive event.');
		}
	});
}

export function restoreEventMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string) => {
			const res = await sendRequest(() =>
				client.POST('/events/{id}/restore', { params: { path: { id } } })
			);
			return unwrapEventResponse(res, 'Failed to restore event.');
		}
	});
}

export function adjustEventRegisteredCountMutationOptions(
	client: typeof defaultApiClient = defaultApiClient
) {
	return mutationOptions({
		mutationFn: async ({ id, delta }: { id: string; delta: number }) => {
			const res = await sendRequest(() =>
				client.POST('/events/{id}/registered-count', {
					params: { path: { id } },
					body: { delta }
				})
			);
			return unwrapEventResponse(res, 'Failed to update registered count.');
		}
	});
}

export function toEventFormValues(event?: PortalEvent): EventFormInput {
	const timezone = event?.timezone ?? DEFAULT_TIMEZONE;
	return {
		title: event?.title ?? '',
		slug: event?.slug ?? '',
		summary: event?.summary ?? '',
		description: event?.description ?? '',
		startsAt: toDateTimeLocalValue(event?.startsAt, timezone),
		endsAt: toDateTimeLocalValue(event?.endsAt, timezone),
		isAllDay: event?.isAllDay ?? false,
		timezone,
		attendanceMode: event?.attendanceMode ?? 'in_person',
		venueName: event?.venueName ?? '',
		venueAddress: event?.venueAddress ?? '',
		onlineUrl: event?.onlineUrl ?? '',
		organizer: event?.organizer ?? '',
		coverImageUrl: event?.coverImageUrl ?? '',
		contactInfo: event?.contactInfo ?? '',
		registrationUrl: event?.registrationUrl ?? '',
		featured: event?.featured ?? false,
		feeLabel: event?.feeLabel ?? '',
		regency: event?.regency ?? '',
		imageAlt: event?.imageAlt ?? '',
		capacity:
			event?.capacity !== null && event?.capacity !== undefined ? String(event.capacity) : '',
		registeredCount: String(event?.registeredCount ?? 0),
		rundown: (event?.rundown ?? []).map((item) => ({
			time: item.time,
			title: item.title,
			speaker: item.speaker ?? '',
			note: item.note ?? ''
		})),
		speakers: (event?.speakers ?? []).map((speaker) => ({
			name: speaker.name,
			role: speaker.role,
			institution: speaker.institution
		})),
		requirements: [...(event?.requirements ?? [])],
		benefits: [...(event?.benefits ?? [])],
		relatedArticleId: event?.relatedArticleId ?? '',
		categoryId: event?.categoryId ?? '',
		tagIds: event?.tags.map((tag) => tag.id) ?? [],
		status: event?.status ?? 'draft',
		cancellationReason: event?.cancellationReason ?? ''
	};
}

export function toEventWritePayload(data: EventFormInput) {
	const capacity = parseOptionalNonNegativeInt(data.capacity);
	const registeredCount = parseNonNegativeInt(data.registeredCount);
	return {
		title: data.title,
		summary: data.summary || null,
		description: data.description || null,
		startsAt: fromDateTimeLocalValue(data.startsAt, data.timezone),
		endsAt: data.endsAt ? fromDateTimeLocalValue(data.endsAt, data.timezone) : null,
		isAllDay: data.isAllDay,
		timezone: data.timezone,
		attendanceMode: data.attendanceMode,
		venueName: data.venueName || null,
		venueAddress: data.venueAddress || null,
		onlineUrl: data.onlineUrl || null,
		organizer: data.organizer || null,
		coverImageUrl: data.coverImageUrl || null,
		contactInfo: data.contactInfo || null,
		registrationUrl: data.registrationUrl || null,
		featured: data.featured,
		feeLabel: data.feeLabel || null,
		regency: data.regency || null,
		imageAlt: data.imageAlt || null,
		capacity: capacity === 'invalid' ? null : capacity,
		registeredCount: registeredCount === 'invalid' ? 0 : registeredCount,
		rundown: normalizeEventRundown(data.rundown),
		speakers: normalizeEventSpeakers(data.speakers),
		requirements: normalizeEventStringList(data.requirements),
		benefits: normalizeEventStringList(data.benefits),
		relatedArticleId: data.relatedArticleId || null,
		categoryId: data.categoryId || null,
		tagIds: data.tagIds,
		status: data.status
	};
}

export function listEventRelatedArticlesQueryOptions(
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.relatedArticles(),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/articles', {
					params: {
						query: {
							archived: false,
							page: 1,
							pageSize: 100
						}
					}
				})
			);
			return unwrapEventResponse(res, 'Failed to load articles.');
		}
	});
}

export function listPublicEventsQueryOptions(
	params: ListPublicEventsParams = {},
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.publicList(params),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/events', {
					params: {
						query: {
							search: params.search || undefined,
							categorySlug: params.categorySlug || undefined,
							tagSlug: params.tagSlug || undefined,
							attendanceMode: params.attendanceMode || undefined,
							timeframe: params.timeframe ?? 'all',
							page: params.page ?? 1,
							pageSize: params.pageSize ?? 50
						}
					}
				})
			);
			return unwrapEventResponse(res, 'Gagal memuat daftar acara.');
		}
	});
}

export function getPublicEventBySlugQueryOptions(
	slug: string,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.publicDetail(slug),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/events/{slug}', {
					params: { path: { slug } }
				})
			);
			return unwrapEventResponse(res, 'Gagal memuat detail acara.');
		}
	});
}

export function listPublicEventCategoriesQueryOptions(
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: eventKeys.publicCategories(),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/categories', {
					params: {
						query: {
							contentType: 'event'
						}
					}
				})
			);
			return unwrapEventResponse(res, 'Gagal memuat kategori acara.');
		}
	});
}
