import {
	RiAlertLine,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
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
	archiveEventMutationOptions,
	createEventMutationOptions,
	eventKeys,
	getEventQueryOptions,
	listActiveEventCategoriesQueryOptions,
	listActiveTagsQueryOptions,
	restoreEventMutationOptions,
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

const NONE_CATEGORY_VALUE = '__none__';

const textareaClassName =
	'border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-28 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50';

interface TaxonomyOption {
	id: string;
	name: string;
	archived: boolean;
}

function mergeTaxonomyOptions(
	active: Array<{ id: string; name: string; status: 'active' | 'archived' }>,
	attached: Array<{ id: string; name: string; status: 'active' | 'archived' }>
): TaxonomyOption[] {
	const map = new Map<string, TaxonomyOption>();
	for (const item of active) {
		map.set(item.id, { id: item.id, name: item.name, archived: item.status === 'archived' });
	}
	for (const item of attached) {
		if (!map.has(item.id)) {
			map.set(item.id, { id: item.id, name: item.name, archived: item.status === 'archived' });
		}
	}
	return Array.from(map.values());
}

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

	return (
		<EventFormInner
			key={eventQuery.data ? `${eventQuery.data.id}:${eventQuery.data.updatedAt}` : 'new'}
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

	function toggleTag(tagId: string, checked: boolean) {
		setValues((prev) => {
			const next = checked
				? Array.from(new Set([...prev.tagIds, tagId]))
				: prev.tagIds.filter((id) => id !== tagId);
			return { ...prev, tagIds: next };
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
		try {
			await updateMutation.mutateAsync({
				id: initialEvent.id,
				body: {
					status: nextStatus,
					...(nextStatus === 'cancelled'
						? { cancellationReason: values.cancellationReason || null }
						: {})
				}
			});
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
		const startsAtIso = fromDateTimeLocalValue(data.startsAt);
		const endsAtIso = data.endsAt ? fromDateTimeLocalValue(data.endsAt) : null;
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

	const selectedCategoryOption = categoryOptions.find((opt) => opt.id === values.categoryId);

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
							<Select
								value={values.attendanceMode}
								onValueChange={(next) => {
									if (next) updateField('attendanceMode', next as EventAttendanceModeValue);
								}}
							>
								<SelectTrigger id="event-attendance-mode" className="w-full">
									<SelectValue>{EVENT_ATTENDANCE_MODE_LABELS[values.attendanceMode]}</SelectValue>
								</SelectTrigger>
								<SelectContent>
									{EVENT_ATTENDANCE_MODES.map((mode) => (
										<SelectItem key={mode} value={mode}>
											{EVENT_ATTENDANCE_MODE_LABELS[mode]}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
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
								<Select
									value={values.categoryId || NONE_CATEGORY_VALUE}
									onValueChange={(next) => {
										updateField(
											'categoryId',
											!next || next === NONE_CATEGORY_VALUE ? '' : String(next)
										);
									}}
								>
									<SelectTrigger id="event-category" className="w-full">
										<SelectValue>
											{selectedCategoryOption
												? `${selectedCategoryOption.name}${selectedCategoryOption.archived ? ' (Archived)' : ''}`
												: 'No category'}
										</SelectValue>
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={NONE_CATEGORY_VALUE}>No category</SelectItem>
										{categoryOptions.map((cat) => (
											<SelectItem key={cat.id} value={cat.id}>
												{cat.name}
												{cat.archived ? ' (Archived)' : ''}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="event-status">Status</Label>
								<Select
									disabled={isArchived}
									value={values.status}
									onValueChange={(next) => {
										if (next) updateField('status', next as EventStatusValue);
									}}
								>
									<SelectTrigger id="event-status" className="w-full">
										<SelectValue>{EVENT_STATUS_LABELS[values.status]}</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{EVENT_STATUSES.map((status) => (
											<SelectItem key={status} value={status}>
												{EVENT_STATUS_LABELS[status]}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{isArchived ? (
									<p className="text-muted-foreground text-xs">
										Restore this event before changing its status.
									</p>
								) : null}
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
													<Badge variant="outline" className="ml-auto">
														Archived
													</Badge>
												) : null}
											</label>
										);
									})}
								</div>
							)}
						</div>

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
