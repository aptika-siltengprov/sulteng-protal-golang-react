import { RiAlertLine, RiArrowLeftLine, RiErrorWarningLine } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type FormEvent } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { canManageEvents, type StaffMember } from '@/features/auth';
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
} from './model';
import {
	EventApiError,
	createEventMutationOptions,
	eventKeys,
	getEventQueryOptions,
	listActiveEventCategoriesQueryOptions,
	listActiveTagsQueryOptions,
	updateEventMutationOptions,
	type PortalEvent
} from './queries';

export interface EventFormPageProps {
	currentStaff: StaffMember;
	eventId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
}

const textareaClassName =
	'border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50';

const selectClassName =
	'border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50';

function buildInitialValues(event?: PortalEvent): EventFormInput {
	return {
		title: event?.title ?? '',
		slug: event?.slug ?? '',
		summary: event?.summary ?? '',
		description: event?.description ?? '',
		startsAt: toDateTimeLocalValue(event?.startsAt),
		endsAt: toDateTimeLocalValue(event?.endsAt),
		isAllDay: event?.isAllDay ?? false,
		timezone: event?.timezone ?? DEFAULT_TIMEZONE,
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

	const eventQuery = useQuery({
		...getEventQueryOptions(eventId ?? '', client),
		enabled: allowed && isEdit
	});
	const categoriesQuery = useQuery({
		...listActiveEventCategoriesQueryOptions(client),
		enabled: allowed
	});
	const tagsQuery = useQuery({
		...listActiveTagsQueryOptions(client),
		enabled: allowed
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
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine className="size-4" />
				<AlertTitle>Unable to load event</AlertTitle>
				<AlertDescription>{eventQuery.error.message}</AlertDescription>
			</Alert>
		);
	}

	return (
		<EventFormInner
			key={eventQuery.data?.id ?? 'new'}
			initialEvent={eventQuery.data}
			categories={categoriesQuery.data?.items ?? []}
			tags={tagsQuery.data?.items ?? []}
			client={client}
			onBack={onBack}
			onSaved={onSaved}
			onSessionExpired={onSessionExpired}
		/>
	);
}

interface EventFormInnerProps {
	initialEvent?: PortalEvent;
	categories: Array<{ id: string; name: string; status: 'active' | 'archived' }>;
	tags: Array<{ id: string; name: string; status: 'active' | 'archived' }>;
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
	const [values, setValues] = useState<EventFormInput>(() => buildInitialValues(initialEvent));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createEventMutationOptions(client));
	const updateMutation = useMutation(updateEventMutationOptions(client));
	const isSaving = createMutation.isPending || updateMutation.isPending;

	const categoryOptions = useMemo(() => {
		const map = new Map<string, { id: string; name: string; archived: boolean }>();
		for (const cat of categories) {
			map.set(cat.id, { id: cat.id, name: cat.name, archived: cat.status === 'archived' });
		}
		if (initialEvent?.category && !map.has(initialEvent.category.id)) {
			map.set(initialEvent.category.id, {
				id: initialEvent.category.id,
				name: initialEvent.category.name,
				archived: initialEvent.category.status === 'archived'
			});
		}
		return Array.from(map.values());
	}, [categories, initialEvent]);

	const tagOptions = useMemo(() => {
		const map = new Map<string, { id: string; name: string; archived: boolean }>();
		for (const tag of tags) {
			map.set(tag.id, { id: tag.id, name: tag.name, archived: tag.status === 'archived' });
		}
		for (const tag of initialEvent?.tags ?? []) {
			if (!map.has(tag.id)) {
				map.set(tag.id, { id: tag.id, name: tag.name, archived: tag.status === 'archived' });
			}
		}
		return Array.from(map.values());
	}, [initialEvent, tags]);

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

	function toggleTag(tagId: string, checked: boolean) {
		setValues((prev) => {
			const next = checked
				? Array.from(new Set([...prev.tagIds, tagId]))
				: prev.tagIds.filter((id) => id !== tagId);
			return { ...prev, tagIds: next };
		});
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
		const startsAtIso = fromDateTimeLocalValue(data.startsAt);
		const endsAtIso = data.endsAt ? fromDateTimeLocalValue(data.endsAt) : null;

		try {
			let saved: PortalEvent;
			if (isEdit && initialEvent) {
				saved = await updateMutation.mutateAsync({
					id: initialEvent.id,
					body: {
						title: data.title,
						slug: data.slug || undefined,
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
						status: data.status,
						cancellationReason:
							data.status === 'cancelled' ? data.cancellationReason || null : undefined
					}
				});
			} else {
				saved = await createMutation.mutateAsync({
					title: data.title,
					slug: data.slug || null,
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
					status: data.status,
					cancellationReason: data.status === 'cancelled' ? data.cancellationReason || null : null
				});
			}
			void queryClient.invalidateQueries({ queryKey: eventKeys.all });
			onSaved(saved);
		} catch (error) {
			if (error instanceof EventApiError && error.status === 401) {
				onSessionExpired?.();
				return;
			}
			setServerError(error instanceof Error ? error.message : 'Unable to save event.');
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
						<div className="space-y-1.5">
							<Label htmlFor="event-title">Title</Label>
							<Input
								id="event-title"
								value={values.title}
								onChange={(e) => updateField('title', e.target.value)}
								placeholder="e.g. Agency Digital Transformation Briefing"
							/>
							{fieldErrors.title ? (
								<p className="text-destructive text-xs">{fieldErrors.title}</p>
							) : null}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-slug">Slug (optional on create)</Label>
							<Input
								id="event-slug"
								value={values.slug}
								onChange={(e) => updateField('slug', e.target.value)}
								placeholder="auto-generated-from-title"
							/>
							{showSlugWarning ? (
								<Alert>
									<RiAlertLine className="size-4" />
									<AlertTitle>Changing slug breaks existing links</AlertTitle>
									<AlertDescription>
										This event is {initialEvent?.status}. Updating its slug will change its public
										URL.
									</AlertDescription>
								</Alert>
							) : null}
							{fieldErrors.slug ? (
								<p className="text-destructive text-xs">{fieldErrors.slug}</p>
							) : null}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-summary">Summary</Label>
							<Input
								id="event-summary"
								value={values.summary}
								onChange={(e) => updateField('summary', e.target.value)}
								placeholder="Short excerpt for listings"
							/>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-description">Description</Label>
							<textarea
								id="event-description"
								className={textareaClassName}
								value={values.description}
								onChange={(e) => updateField('description', e.target.value)}
								placeholder="Full plain-text event details"
							/>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Schedule &amp; attendance</CardTitle>
					</CardHeader>
					<CardContent className="grid gap-4 md:grid-cols-2">
						<div className="space-y-1.5">
							<Label htmlFor="event-starts-at">Starts at</Label>
							<Input
								id="event-starts-at"
								type="datetime-local"
								value={values.startsAt}
								onChange={(e) => updateField('startsAt', e.target.value)}
							/>
							{fieldErrors.startsAt ? (
								<p className="text-destructive text-xs">{fieldErrors.startsAt}</p>
							) : null}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-ends-at">Ends at (optional)</Label>
							<Input
								id="event-ends-at"
								type="datetime-local"
								value={values.endsAt}
								onChange={(e) => updateField('endsAt', e.target.value)}
							/>
							{fieldErrors.endsAt ? (
								<p className="text-destructive text-xs">{fieldErrors.endsAt}</p>
							) : null}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-timezone">Timezone</Label>
							<Input
								id="event-timezone"
								value={values.timezone}
								onChange={(e) => updateField('timezone', e.target.value)}
							/>
							{fieldErrors.timezone ? (
								<p className="text-destructive text-xs">{fieldErrors.timezone}</p>
							) : null}
						</div>

						<div className="flex items-center gap-3 pt-6">
							<Switch
								id="event-all-day"
								checked={values.isAllDay}
								onCheckedChange={(checked) => updateField('isAllDay', Boolean(checked))}
							/>
							<Label htmlFor="event-all-day">All-day event</Label>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-attendance-mode">Attendance mode</Label>
							<select
								id="event-attendance-mode"
								className={selectClassName}
								value={values.attendanceMode}
								onChange={(e) =>
									updateField('attendanceMode', e.target.value as EventAttendanceModeValue)
								}
							>
								{EVENT_ATTENDANCE_MODES.map((mode) => (
									<option key={mode} value={mode}>
										{EVENT_ATTENDANCE_MODE_LABELS[mode]}
									</option>
								))}
							</select>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="event-venue-name">Venue name</Label>
							<Input
								id="event-venue-name"
								value={values.venueName}
								onChange={(e) => updateField('venueName', e.target.value)}
								placeholder="Required to publish in-person or hybrid events"
							/>
							{fieldErrors.venueName ? (
								<p className="text-destructive text-xs">{fieldErrors.venueName}</p>
							) : null}
						</div>

						<div className="space-y-1.5 md:col-span-2">
							<Label htmlFor="event-venue-address">Venue address</Label>
							<Input
								id="event-venue-address"
								value={values.venueAddress}
								onChange={(e) => updateField('venueAddress', e.target.value)}
							/>
						</div>

						<div className="space-y-1.5 md:col-span-2">
							<Label htmlFor="event-online-url">Online URL</Label>
							<Input
								id="event-online-url"
								value={values.onlineUrl}
								onChange={(e) => updateField('onlineUrl', e.target.value)}
								placeholder="https://..."
							/>
							{fieldErrors.onlineUrl ? (
								<p className="text-destructive text-xs">{fieldErrors.onlineUrl}</p>
							) : null}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Metadata &amp; links</CardTitle>
					</CardHeader>
					<CardContent className="grid gap-4 md:grid-cols-2">
						<div className="space-y-1.5">
							<Label htmlFor="event-organizer">Organizer</Label>
							<Input
								id="event-organizer"
								value={values.organizer}
								onChange={(e) => updateField('organizer', e.target.value)}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="event-contact-info">Contact info</Label>
							<Input
								id="event-contact-info"
								value={values.contactInfo}
								onChange={(e) => updateField('contactInfo', e.target.value)}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="event-registration-url">Registration URL</Label>
							<Input
								id="event-registration-url"
								value={values.registrationUrl}
								onChange={(e) => updateField('registrationUrl', e.target.value)}
								placeholder="https://..."
							/>
							{fieldErrors.registrationUrl ? (
								<p className="text-destructive text-xs">{fieldErrors.registrationUrl}</p>
							) : null}
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="event-cover-image-url">Cover image URL</Label>
							<Input
								id="event-cover-image-url"
								value={values.coverImageUrl}
								onChange={(e) => updateField('coverImageUrl', e.target.value)}
								placeholder="https://..."
							/>
							{fieldErrors.coverImageUrl ? (
								<p className="text-destructive text-xs">{fieldErrors.coverImageUrl}</p>
							) : null}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Taxonomy &amp; lifecycle</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2">
							<div className="space-y-1.5">
								<Label htmlFor="event-category">Category</Label>
								<select
									id="event-category"
									className={selectClassName}
									value={values.categoryId}
									onChange={(e) => updateField('categoryId', e.target.value)}
								>
									<option value="">No category</option>
									{categoryOptions.map((cat) => (
										<option key={cat.id} value={cat.id}>
											{cat.name}
											{cat.archived ? ' (Archived)' : ''}
										</option>
									))}
								</select>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="event-status">Status</Label>
								<select
									id="event-status"
									className={selectClassName}
									value={values.status}
									onChange={(e) => updateField('status', e.target.value as EventStatusValue)}
								>
									{EVENT_STATUSES.map((status) => (
										<option key={status} value={status}>
											{EVENT_STATUS_LABELS[status]}
										</option>
									))}
								</select>
							</div>
						</div>

						{values.status === 'cancelled' ? (
							<div className="space-y-1.5">
								<Label htmlFor="event-cancellation-reason">Cancellation reason</Label>
								<Input
									id="event-cancellation-reason"
									value={values.cancellationReason}
									onChange={(e) => updateField('cancellationReason', e.target.value)}
									placeholder="Optional public notice explaining why the event was cancelled"
								/>
							</div>
						) : null}

						<div className="space-y-2">
							<Label>Tags</Label>
							{tagOptions.length === 0 ? (
								<p className="text-muted-foreground text-xs">No active tags available.</p>
							) : (
								<div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
									{tagOptions.map((tag) => {
										const checked = values.tagIds.includes(tag.id);
										return (
											<label
												key={tag.id}
												className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm"
											>
												<Checkbox
													checked={checked}
													onCheckedChange={(state) => toggleTag(tag.id, Boolean(state))}
												/>
												<span className="truncate">{tag.name}</span>
												{tag.archived ? (
													<Badge variant="outline" className="ml-auto text-[10px]">
														Archived
													</Badge>
												) : null}
											</label>
										);
									})}
								</div>
							)}
						</div>
					</CardContent>
				</Card>
			</form>
		</>
	);
}
