import { RiArrowLeftLine, RiErrorWarningLine } from '@remixicon/react';
import { format } from 'date-fns';
import { useMemo } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageEvents, type StaffMember } from '@/features/auth';
import {
	TaxonomyApiError,
	mergeTaxonomyOptions,
	type TaxonomyOptionSource
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { EventLifecycleActions } from './event-lifecycle-actions';
import { EventLookupErrorAlert } from './event-lookup-error-alert';
import { EventRegisteredCountField } from './event-registered-count-field';
import {
	EventRundownEditor,
	EventSpeakersEditor,
	EventStringListEditor
} from './event-structured-editors';
import { useEventForm } from './use-event-form';
import { useEventFormQueries } from './use-event-form-queries';
import {
	EVENT_ATTENDANCE_MODE_LABELS,
	EVENT_ATTENDANCE_MODES,
	EVENT_STATUS_LABELS,
	EVENT_STATUSES,
	SULTENG_REGENCIES,
	isSlugChangeWarningVisible,
	type EventAttendanceModeValue,
	type EventStatusValue
} from '../model';
import { EventApiError, type EventRelatedArticleRef, type PortalEvent } from '../queries';

export interface EventFormPageProps {
	currentStaff: StaffMember;
	eventId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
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

	const { eventQuery, categoriesQuery, tagsQuery, relatedArticlesQuery } = useEventFormQueries({
		eventId,
		allowed,
		client,
		onSessionExpired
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
	const relatedArticlesErrorStatus =
		relatedArticlesQuery.error instanceof EventApiError ? relatedArticlesQuery.error.status : 0;

	return (
		<>
			{categoriesQuery.isError ? (
				<EventLookupErrorAlert
					resourceLabel="Categories"
					message={categoriesQuery.error.message}
					status={categoriesErrorStatus}
					onRetry={() => void categoriesQuery.refetch()}
				/>
			) : null}
			{tagsQuery.isError ? (
				<EventLookupErrorAlert
					resourceLabel="Tags"
					message={tagsQuery.error.message}
					status={tagsErrorStatus}
					onRetry={() => void tagsQuery.refetch()}
				/>
			) : null}
			{relatedArticlesQuery.isError ? (
				<EventLookupErrorAlert
					resourceLabel="Related articles"
					message={relatedArticlesQuery.error.message}
					status={relatedArticlesErrorStatus}
					onRetry={() => void relatedArticlesQuery.refetch()}
				/>
			) : null}
			<EventFormInner
				key={isEdit && eventQuery.data ? eventQuery.data.id : 'new'}
				initialEvent={eventQuery.data}
				categories={categoriesQuery.data?.items ?? []}
				tags={tagsQuery.data?.items ?? []}
				articles={
					relatedArticlesQuery.data?.items.map((a) => ({
						id: a.id,
						slug: a.slug,
						title: a.title
					})) ?? []
				}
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
	articles: EventRelatedArticleRef[];
	client: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
}

function EventFormInner({
	initialEvent,
	categories,
	tags,
	articles,
	client,
	onBack,
	onSaved,
	onSessionExpired
}: EventFormInnerProps) {
	const {
		values,
		fieldErrors,
		serverError,
		isEdit,
		isArchived,
		isSaving,
		disableStepDecrement,
		disableStepIncrement,
		updateField,
		setLifecycleStatus,
		toggleArchive,
		adjustRegisteredCount,
		submit
	} = useEventForm({ initialEvent, client, onSaved, onSessionExpired });

	const categoryOptions = useMemo(
		() => mergeTaxonomyOptions(categories, initialEvent?.category ? [initialEvent.category] : []),
		[categories, initialEvent]
	);

	const tagOptions = useMemo(
		() => mergeTaxonomyOptions(tags, initialEvent?.tags ?? []),
		[initialEvent, tags]
	);

	const articleOptions = useMemo(() => {
		const map = new Map<string, EventRelatedArticleRef>();
		for (const article of articles) {
			map.set(article.id, article);
		}
		if (initialEvent?.relatedArticle && !map.has(initialEvent.relatedArticle.id)) {
			map.set(initialEvent.relatedArticle.id, initialEvent.relatedArticle);
		}
		return Array.from(map.values()).map((article) => ({
			value: article.id,
			label: article.title
		}));
	}, [articles, initialEvent]);

	const showSlugWarning = isSlugChangeWarningVisible(
		initialEvent?.status,
		initialEvent?.slug,
		values.slug
	);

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

			<form id="event-editor-form" onSubmit={(e) => void submit(e)} className="space-y-6">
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
						<FormField
							id="event-image-alt"
							label="Cover image alt text"
							placeholder="Accessible description of the banner image"
							value={values.imageAlt}
							onValueChange={(value) => updateField('imageAlt', value)}
							error={fieldErrors.imageAlt}
						/>
						<FormField
							id="event-fee-label"
							label="Fee label"
							placeholder="e.g. Gratis, Terbuka untuk umum"
							value={values.feeLabel}
							onValueChange={(value) => updateField('feeLabel', value)}
							error={fieldErrors.feeLabel}
						/>
						<Field data-invalid={Boolean(fieldErrors.regency)}>
							<FieldLabel htmlFor="event-regency">Regency / City</FieldLabel>
							<Input
								id="event-regency"
								list="sulteng-regencies-list"
								placeholder="Select or type a regency/city"
								aria-invalid={Boolean(fieldErrors.regency)}
								aria-describedby={fieldErrors.regency ? 'event-regency-error' : undefined}
								value={values.regency}
								onChange={(e) => updateField('regency', e.target.value)}
							/>
							<datalist id="sulteng-regencies-list">
								{SULTENG_REGENCIES.map((regency) => (
									<option key={regency} value={regency} />
								))}
							</datalist>
							{fieldErrors.regency ? (
								<FieldError id="event-regency-error">{fieldErrors.regency}</FieldError>
							) : null}
						</Field>
						<FormField
							type="switch"
							id="event-featured"
							label="Featured event"
							className="pt-6"
							checked={values.featured}
							onCheckedChange={(checked) => updateField('featured', checked)}
						/>
						<FormField
							id="event-capacity"
							label="Capacity"
							type="number"
							min={0}
							step={1}
							optional
							placeholder="Leave blank for unlimited"
							value={values.capacity}
							onValueChange={(value) => updateField('capacity', value)}
							error={fieldErrors.capacity}
						/>
						<EventRegisteredCountField
							value={values.registeredCount}
							error={fieldErrors.registeredCount}
							showSteppers={isEdit}
							disableDecrement={disableStepDecrement}
							disableIncrement={disableStepIncrement}
							onChange={(value) => updateField('registeredCount', value)}
							onAdjust={(delta) => void adjustRegisteredCount(delta)}
						/>
						<FormField
							type="select"
							id="event-related-article"
							label="Related article"
							clearable
							placeholder="No related article"
							className="md:col-span-2"
							value={values.relatedArticleId}
							options={articleOptions}
							onValueChange={(value) => updateField('relatedArticleId', value)}
							error={fieldErrors.relatedArticleId}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Program &amp; participant info</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<EventRundownEditor
							items={values.rundown}
							disabled={isSaving}
							error={fieldErrors.rundown}
							onChange={(items) => updateField('rundown', items)}
						/>
						<EventSpeakersEditor
							items={values.speakers}
							disabled={isSaving}
							error={fieldErrors.speakers}
							onChange={(items) => updateField('speakers', items)}
						/>
						<EventStringListEditor
							label="Requirements"
							itemLabel="Requirement"
							addLabel="Add requirement"
							emptyText="No requirements added."
							placeholder="e.g. Bring valid government ID"
							items={values.requirements}
							disabled={isSaving}
							onChange={(items) => updateField('requirements', items)}
						/>
						<EventStringListEditor
							label="Benefits"
							itemLabel="Benefit"
							addLabel="Add benefit"
							emptyText="No benefits added."
							placeholder="e.g. E-certificate"
							items={values.benefits}
							disabled={isSaving}
							onChange={(items) => updateField('benefits', items)}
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
						{initialEvent ? (
							<EventLifecycleActions
								status={initialEvent.status}
								isArchived={isArchived}
								disabled={isSaving}
								onSetStatus={(status) => void setLifecycleStatus(status)}
								onToggleArchive={() => void toggleArchive()}
							/>
						) : null}
					</CardContent>
				</Card>

				{initialEvent ? (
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
