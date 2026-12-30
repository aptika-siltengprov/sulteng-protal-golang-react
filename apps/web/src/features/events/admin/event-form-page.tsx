import {
	RiArchiveLine,
	RiArrowLeftLine,
	RiCloseCircleLine,
	RiDraftLine,
	RiErrorWarningLine,
	RiGlobalLine,
	RiRestartLine
} from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useMemo, useState, type FormEvent } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageEvents, type StaffMember } from '@/features/auth';
import {
	TaxonomyApiError,
	listCategoriesQueryOptions,
	listTagsQueryOptions,
	mergeTaxonomyOptions,
	type TaxonomyOptionSource
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	DEFAULT_TIMEZONE,
	EVENT_ATTENDANCE_MODE_LABELS,
	EVENT_ATTENDANCE_MODES,
	EVENT_STATUS_LABELS,
	EVENT_STATUSES,
	eventFormSchema,
	fromDateTimeLocalValue,
	isSlugChangeWarningVisible,
	toDateTimeLocalValue,
	type EventAttendanceModeValue,
	type EventFormInput,
	type EventStatusValue
} from '../model';
import {
	EventApiError,
	archiveEventMutationOptions,
	createEventMutationOptions,
	eventKeys,
	getEventQueryOptions,
	restoreEventMutationOptions,
	updateEventMutationOptions,
	type PortalEvent
} from '../queries';

export interface EventFormPageProps {
	currentStaff: StaffMember;
	eventId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
}

function buildInitialValues(event?: PortalEvent): EventFormInput {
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
		categoryId: event?.categoryId ?? '',
		tagIds: event?.tags.map((tag) => tag.id) ?? [],
		status: event?.status ?? 'draft',
		cancellationReason: event?.cancellationReason ?? ''
	};
}

function buildBaseEventPayload(
	data: EventFormInput,
	startsAtIso: string,
	endsAtIso: string | null
) {
	return {
		title: data.title,
		summary: data.summary || null,
		description: data.description || null,
		startsAt: startsAtIso,
		endsAt: endsAtIso,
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
		categoryId: data.categoryId || null,
		tagIds: data.tagIds,
		status: data.status
	};
}

function formatAuditTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}

export function EventFormPage({
	currentStaff,
	eventId,
	client = defaultApiClient,
	onBack,
	onSaved,
	onSessionExpired
}: EventFormPageProps) {
	const allowed = canManageEvents(currentStaff.roles);
	const isEdit = Boolean(eventId);

	const eventBaseOptions = getEventQueryOptions(eventId ?? '', client);
	const eventQuery = useQuery({
		...eventBaseOptions,
		enabled: allowed && isEdit,
		queryFn: async (ctx) => {
			try {
				return await eventBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof EventApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});
	const categoriesBaseOptions = listCategoriesQueryOptions(
		{ contentType: 'event', status: 'active' },
		client
	);
	const categoriesQuery = useQuery({
		...categoriesBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await categoriesBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});
	const tagsBaseOptions = listTagsQueryOptions({ status: 'active' }, client);
	const tagsQuery = useQuery({
		...tagsBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await tagsBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	if (!allowed) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine className="size-4" />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					Administrator or editor role is required to manage events.
				</AlertDescription>
			</Alert>
		);
	}

	if (isEdit && eventQuery.isPending) {
		return (
			<div className="space-y-4" aria-label="Loading event">
				<Skeleton className="h-10 w-64" />
				<Skeleton className="h-96 w-full" />
			</div>
		);
	}

	if (isEdit && eventQuery.isError) {
		const errorStatus = eventQuery.error instanceof EventApiError ? eventQuery.error.status : 0;
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine className="size-4" />
				<AlertTitle>Unable to load event</AlertTitle>
				<AlertDescription className="flex items-center justify-between gap-4">
					<span>{eventQuery.error.message}</span>
					{errorStatus !== 401 && errorStatus !== 403 && errorStatus !== 404 ? (
						<Button variant="outline" size="sm" onClick={() => void eventQuery.refetch()}>
							Retry
						</Button>
					) : null}
				</AlertDescription>
			</Alert>
		);
	}

	const categoriesErrorStatus =
		categoriesQuery.error instanceof TaxonomyApiError ? categoriesQuery.error.status : 0;
	const tagsErrorStatus = tagsQuery.error instanceof TaxonomyApiError ? tagsQuery.error.status : 0;

	return (
		<>
			{categoriesQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>
						{categoriesErrorStatus === 403 ? 'Categories unavailable' : 'Unable to load categories'}
					</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>{categoriesQuery.error.message}</span>
						{categoriesErrorStatus !== 401 && categoriesErrorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void categoriesQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : null}
			{tagsQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>
						{tagsErrorStatus === 403 ? 'Tags unavailable' : 'Unable to load tags'}
					</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>{tagsQuery.error.message}</span>
						{tagsErrorStatus !== 401 && tagsErrorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void tagsQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : null}
			<EventFormInner
				key={isEdit && eventQuery.data ? eventQuery.data.id : 'new'}
				initialEvent={eventQuery.data}
				categories={categoriesQuery.data?.items ?? []}
				tags={tagsQuery.data?.items ?? []}
				client={client}
				onBack={onBack}
				onSaved={onSaved}
				onSessionExpired={onSessionExpired}
			/>
		</>
	);
}

interface EventFormInnerProps {
	initialEvent?: PortalEvent;
	categories: TaxonomyOptionSource[];
	tags: TaxonomyOptionSource[];
	client: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
}

function EventFormInner({
	initialEvent,
	categories,
	tags,
	client,
	onBack,
	onSaved,
	onSessionExpired
}: EventFormInnerProps) {
	const queryClient = useQueryClient();
	const isEdit = Boolean(initialEvent);
	const isArchived = Boolean(initialEvent?.archivedAt);
	const [values, setValues] = useState<EventFormInput>(() => buildInitialValues(initialEvent));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createEventMutationOptions(client));
	const updateMutation = useMutation(updateEventMutationOptions(client));
	const archiveMutation = useMutation(archiveEventMutationOptions(client));
	const restoreMutation = useMutation(restoreEventMutationOptions(client));
	const isSaving =
		createMutation.isPending ||
		updateMutation.isPending ||
		archiveMutation.isPending ||
		restoreMutation.isPending;

	const categoryOptions = useMemo(
		() => mergeTaxonomyOptions(categories, initialEvent?.category ? [initialEvent.category] : []),
		[categories, initialEvent]
	);

	const tagOptions = useMemo(
		() => mergeTaxonomyOptions(tags, initialEvent?.tags ?? []),
		[initialEvent, tags]
	);

	const showSlugWarning = isSlugChangeWarningVisible(
		initialEvent?.status,
		initialEvent?.slug,
		values.slug
	);

	function updateField<K extends keyof EventFormInput>(key: K, value: EventFormInput[K]) {
		setValues((prev) => ({ ...prev, [key]: value }));
		setFieldErrors((prev) => {
			if (!(key in prev)) return prev;
			const next = { ...prev };
			delete next[key];
			return next;
		});
	}

	function handleMutationError(error: unknown) {
		if (error instanceof EventApiError && error.status === 401) {
			onSessionExpired?.();
			return;
		}
		setServerError(error instanceof Error ? error.message : 'Unable to save event.');
	}

	async function handleLifecycleStatus(nextStatus: EventStatusValue) {
		if (!initialEvent) return;
		setServerError(null);
		setFieldErrors({});
		const parsed = eventFormSchema.safeParse({ ...values, status: nextStatus });
		if (!parsed.success) {
			const errors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? 'form');
				if (!errors[key]) errors[key] = issue.message;
			}
			setFieldErrors(errors);
			return;
		}
		const data = parsed.data;
		const startsAtIso = fromDateTimeLocalValue(data.startsAt, data.timezone);
		const endsAtIso = data.endsAt ? fromDateTimeLocalValue(data.endsAt, data.timezone) : null;
		const basePayload = buildBaseEventPayload(data, startsAtIso, endsAtIso);
		try {
			const saved = await updateMutation.mutateAsync({
				id: initialEvent.id,
				body: {
					...basePayload,
					slug: data.slug || undefined,
					status: nextStatus,
					cancellationReason:
						nextStatus === 'cancelled' ? data.cancellationReason || null : undefined
				}
			});
			setValues((prev) => ({ ...prev, status: saved.status }));
			void queryClient.invalidateQueries({ queryKey: eventKeys.all });
		} catch (error) {
			handleMutationError(error);
		}
	}

	async function handleArchiveToggle() {
		if (!initialEvent) return;
		setServerError(null);
		try {
			if (isArchived) {
				await restoreMutation.mutateAsync(initialEvent.id);
			} else {
				await archiveMutation.mutateAsync(initialEvent.id);
			}
			void queryClient.invalidateQueries({ queryKey: eventKeys.all });
		} catch (error) {
			handleMutationError(error);
		}
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault();
		setServerError(null);
		const parsed = eventFormSchema.safeParse(values);
		if (!parsed.success) {
			const errors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? 'form');
				if (!errors[key]) errors[key] = issue.message;
			}
			setFieldErrors(errors);
			return;
		}
		setFieldErrors({});
		const data = parsed.data;
		const startsAtIso = fromDateTimeLocalValue(data.startsAt, data.timezone);
		const endsAtIso = data.endsAt ? fromDateTimeLocalValue(data.endsAt, data.timezone) : null;
		const basePayload = buildBaseEventPayload(data, startsAtIso, endsAtIso);

		try {
			let saved: PortalEvent;
			if (isEdit && initialEvent) {
				saved = await updateMutation.mutateAsync({
					id: initialEvent.id,
					body: {
						...basePayload,
						slug: data.slug || undefined,
						status: isArchived ? initialEvent.status : data.status,
						cancellationReason:
							data.status === 'cancelled' ? data.cancellationReason || null : undefined
					}
				});
			} else {
				saved = await createMutation.mutateAsync({
					...basePayload,
					slug: data.slug || null,
					cancellationReason: data.status === 'cancelled' ? data.cancellationReason || null : null
				});
			}
			void queryClient.invalidateQueries({ queryKey: eventKeys.all });
			onSaved(saved);
		} catch (error) {
			handleMutationError(error);
		}
	}

	return (
		<>
			<HeaderActions>
				<Button type="button" variant="secondary" onClick={onBack}>
					<RiArrowLeftLine className="size-4" />
					Back to events
				</Button>
				<Button type="submit" form="event-editor-form" disabled={isSaving}>
					{isSaving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
				</Button>
			</HeaderActions>

			<form id="event-editor-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
				{serverError ? (
					<Alert variant="destructive">
						<RiErrorWarningLine className="size-4" />
						<AlertTitle>Unable to save event</AlertTitle>
						<AlertDescription>{serverError}</AlertDescription>
					</Alert>
				) : null}

				<Card>
					<CardHeader>
						<CardTitle>Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							id="event-title"
							label="Title"
							placeholder="e.g. Agency Digital Transformation Briefing"
							value={values.title}
							onValueChange={(value) => updateField('title', value)}
							error={fieldErrors.title}
						/>

						<FormField
							id="event-slug"
							label="Slug (optional on create)"
							placeholder="auto-generated-from-title"
							warning={
								showSlugWarning && (
									<span>
										<strong>Changing slug breaks existing links</strong> This event is{' '}
										{initialEvent?.status}. Updating its slug will change its public URL.
									</span>
								)
							}
							value={values.slug}
							onValueChange={(value) => updateField('slug', value)}
							error={fieldErrors.slug}
						/>

						<FormField
							id="event-summary"
							label="Summary"
							placeholder="Short excerpt for listings"
							value={values.summary}
							onValueChange={(value) => updateField('summary', value)}
							error={fieldErrors.summary}
						/>

						<RichTextEditor
							id="event-description"
							label="Description"
							placeholder="Write full event details..."
							value={values.description}
							onValueChange={(value) => updateField('description', value)}
							disabled={isSaving}
							error={fieldErrors.description}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Schedule &amp; attendance</CardTitle>
					</CardHeader>
					<CardContent className="grid gap-4 md:grid-cols-2">
						<FormField
							id="event-starts-at"
							label="Starts at"
							type="datetime-local"
							value={values.startsAt}
							onValueChange={(value) => updateField('startsAt', value)}
							error={fieldErrors.startsAt}
						/>

						<FormField
							id="event-ends-at"
							label="Ends at"
							type="datetime-local"
							optional
							value={values.endsAt}
							onValueChange={(value) => updateField('endsAt', value)}
							error={fieldErrors.endsAt}
						/>

						<FormField
							id="event-timezone"
							label="Timezone"
							value={values.timezone}
							onValueChange={(value) => updateField('timezone', value)}
							error={fieldErrors.timezone}
						/>

						<FormField
							type="switch"
							id="event-all-day"
							label="All-day event"
							className="pt-6"
							checked={values.isAllDay}
							onCheckedChange={(checked) => updateField('isAllDay', checked)}
						/>
						<FormField<EventAttendanceModeValue>
							type="select"
							id="event-attendance-mode"
							label="Attendance mode"
							value={values.attendanceMode}
							options={EVENT_ATTENDANCE_MODES.map((value) => ({
								value,
								label: EVENT_ATTENDANCE_MODE_LABELS[value]
							}))}
							onValueChange={(value: EventAttendanceModeValue) =>
								updateField('attendanceMode', value)
							}
							error={fieldErrors.attendanceMode}
						/>
						<FormField
							id="event-venue-name"
							label="Venue name"
							placeholder="Required to publish in-person or hybrid events"
							value={values.venueName}
							onValueChange={(value) => updateField('venueName', value)}
							error={fieldErrors.venueName}
						/>

						<FormField
							id="event-venue-address"
							label="Venue address"
							className="md:col-span-2"
							value={values.venueAddress}
							onValueChange={(value) => updateField('venueAddress', value)}
							error={fieldErrors.venueAddress}
						/>

						<FormField
							id="event-online-url"
							label="Online URL"
							placeholder="https://..."
							className="md:col-span-2"
							value={values.onlineUrl}
							onValueChange={(value) => updateField('onlineUrl', value)}
							error={fieldErrors.onlineUrl}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Metadata &amp; links</CardTitle>
					</CardHeader>
					<CardContent className="grid gap-4 md:grid-cols-2">
						<FormField
							id="event-organizer"
							label="Organizer"
							value={values.organizer}
							onValueChange={(value) => updateField('organizer', value)}
							error={fieldErrors.organizer}
						/>
						<FormField
							id="event-contact-info"
							label="Contact info"
							value={values.contactInfo}
							onValueChange={(value) => updateField('contactInfo', value)}
							error={fieldErrors.contactInfo}
						/>
						<FormField
							id="event-registration-url"
							label="Registration URL"
							placeholder="https://..."
							value={values.registrationUrl}
							onValueChange={(value) => updateField('registrationUrl', value)}
							error={fieldErrors.registrationUrl}
						/>
						<FormField
							id="event-cover-image-url"
							label="Cover image URL"
							placeholder="https://..."
							value={values.coverImageUrl}
							onValueChange={(value) => updateField('coverImageUrl', value)}
							error={fieldErrors.coverImageUrl}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Taxonomy &amp; lifecycle</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2">
							<FormField
								type="select"
								id="event-category"
								label="Category"
								clearable
								placeholder="No category"
								value={values.categoryId}
								options={categoryOptions.map((category) => ({
									value: category.id,
									label: category.name + (category.archived ? ' (Archived)' : '')
								}))}
								onValueChange={(value) => updateField('categoryId', value)}
								error={fieldErrors.categoryId}
							/>
							<FormField<EventStatusValue>
								type="select"
								id="event-status"
								label="Status"
								disabled={isArchived}
								value={values.status}
								options={EVENT_STATUSES.map((value) => ({
									value,
									label: EVENT_STATUS_LABELS[value]
								}))}
								onValueChange={(value: EventStatusValue) => updateField('status', value)}
								error={fieldErrors.status}
								description={
									isArchived ? 'Restore this event before changing its status.' : undefined
								}
							/>
						</div>
						{values.status === 'cancelled' ? (
							<FormField
								id="event-cancellation-reason"
								label="Cancellation reason"
								placeholder="Optional public notice explaining why the event was cancelled"
								value={values.cancellationReason}
								onValueChange={(value) => updateField('cancellationReason', value)}
								error={fieldErrors.cancellationReason}
							/>
						) : null}

						<FormField
							type="checkbox-group"
							columns={3}
							label="Tags"
							emptyMessage="No active tags available."
							options={tagOptions.map((tag) => ({
								value: tag.id,
								label: tag.name,
								badge: tag.archived ? 'Archived' : undefined
							}))}
							value={values.tagIds}
							onValueChange={(value) => updateField('tagIds', value)}
							error={fieldErrors.tagIds}
						/>
						{isEdit && initialEvent ? (
							<div className="flex flex-wrap items-center gap-2 border-t pt-4">
								{!isArchived ? (
									<>
										{initialEvent.status !== 'published' ? (
											<Button
												type="button"
												variant="outline"
												size="sm"
												disabled={isSaving}
												onClick={() => void handleLifecycleStatus('published')}
											>
												<RiGlobalLine className="size-4" />
												Publish
											</Button>
										) : null}
										{initialEvent.status !== 'cancelled' ? (
											<Button
												type="button"
												variant="outline"
												size="sm"
												disabled={isSaving}
												onClick={() => void handleLifecycleStatus('cancelled')}
											>
												<RiCloseCircleLine className="size-4" />
												Cancel event
											</Button>
										) : null}
										{initialEvent.status !== 'draft' ? (
											<Button
												type="button"
												variant="outline"
												size="sm"
												disabled={isSaving}
												onClick={() => void handleLifecycleStatus('draft')}
											>
												<RiDraftLine className="size-4" />
												Set draft
											</Button>
										) : null}
									</>
								) : null}
								<Button
									type="button"
									variant={isArchived ? 'outline' : 'destructive'}
									size="sm"
									disabled={isSaving}
									onClick={() => void handleArchiveToggle()}
								>
									{isArchived ? (
										<>
											<RiRestartLine className="size-4" />
											Restore event
										</>
									) : (
										<>
											<RiArchiveLine className="size-4" />
											Archive event
										</>
									)}
								</Button>
							</div>
						) : null}
					</CardContent>
				</Card>

				{isEdit && initialEvent ? (
					<Card>
						<CardHeader>
							<CardTitle>Audit attribution</CardTitle>
						</CardHeader>
						<CardContent className="grid gap-4 text-sm sm:grid-cols-2">
							<div>
								<div className="text-muted-foreground text-xs">Created by</div>
								<div className="font-mono text-xs">{initialEvent.createdBy ?? '—'}</div>
							</div>
							<div>
								<div className="text-muted-foreground text-xs">Created at</div>
								<div>{formatAuditTimestamp(initialEvent.createdAt)}</div>
							</div>
							<div>
								<div className="text-muted-foreground text-xs">Updated by</div>
								<div className="font-mono text-xs">{initialEvent.updatedBy ?? '—'}</div>
							</div>
							<div>
								<div className="text-muted-foreground text-xs">Updated at</div>
								<div>{formatAuditTimestamp(initialEvent.updatedAt)}</div>
							</div>
						</CardContent>
					</Card>
				) : null}
			</form>
		</>
	);
}
