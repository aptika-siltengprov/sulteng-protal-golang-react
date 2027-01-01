import { format } from 'date-fns';
import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { TaxonomyOption } from '@/features/taxonomy';
import { EventDateRangePicker } from './event-date-range-picker';
import { EventLifecycleActions } from './event-lifecycle-actions';
import { EventRegisteredCountField } from './event-registered-count-field';
import { EventRundownEditor } from './event-rundown-editor';
import { EventSpeakersEditor } from './event-speakers-editor';
import { EventStringListEditor } from './event-string-list-editor';
import {
	EVENT_ATTENDANCE_MODE_LABELS,
	EVENT_ATTENDANCE_MODES,
	EVENT_STATUS_LABELS,
	EVENT_STATUSES,
	SULTENG_REGENCIES,
	type EventAttendanceModeValue,
	type EventFormInput,
	type EventStatusValue
} from '../model';
import type { PortalEvent } from '../queries';

type EventFormErrors = Partial<Record<keyof EventFormInput, string>>;
type UpdateFieldFn = <K extends keyof EventFormInput>(key: K, value: EventFormInput[K]) => void;

function formatAuditTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}

interface EventDetailsCardProps {
	values: EventFormInput;
	fieldErrors: EventFormErrors;
	isSaving: boolean;
	showSlugWarning: boolean;
	currentStatus?: PortalEvent['status'];
	updateField: UpdateFieldFn;
}

export function EventDetailsCard({
	values,
	fieldErrors,
	isSaving,
	showSlugWarning,
	currentStatus,
	updateField
}: EventDetailsCardProps) {
	return (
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
								<strong>Changing slug breaks existing links</strong> This event is {currentStatus}.
								Updating its slug will change its public URL.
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
	);
}

interface EventScheduleCardProps {
	values: EventFormInput;
	fieldErrors: EventFormErrors;
	updateField: UpdateFieldFn;
}

export function EventScheduleCard({ values, fieldErrors, updateField }: EventScheduleCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Schedule &amp; attendance</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-start">
					<div className="min-w-0 flex-1">
						<EventDateRangePicker
							startsAt={values.startsAt}
							endsAt={values.endsAt}
							isAllDay={values.isAllDay}
							startsAtError={fieldErrors.startsAt}
							endsAtError={fieldErrors.endsAt}
							onRangeChange={({ startsAt, endsAt }) => {
								updateField('startsAt', startsAt);
								updateField('endsAt', endsAt);
							}}
						/>
					</div>
					<Field orientation="horizontal" className="w-auto shrink-0 md:pt-7">
						<Switch
							id="event-all-day"
							checked={values.isAllDay}
							onCheckedChange={(checked) => updateField('isAllDay', checked)}
						/>
						<FieldLabel htmlFor="event-all-day">All-day event</FieldLabel>
					</Field>
				</div>

				<FormField
					id="event-timezone"
					label="Timezone"
					value={values.timezone}
					onValueChange={(value) => updateField('timezone', value)}
					error={fieldErrors.timezone}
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
					onValueChange={(value: EventAttendanceModeValue) => updateField('attendanceMode', value)}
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
	);
}

interface EventMetadataCardProps {
	values: EventFormInput;
	fieldErrors: EventFormErrors;
	isEdit: boolean;
	disableStepDecrement: boolean;
	disableStepIncrement: boolean;
	articleOptions: Array<{ value: string; label: string }>;
	updateField: UpdateFieldFn;
	onAdjustRegisteredCount: (delta: number) => void;
}

export function EventMetadataCard({
	values,
	fieldErrors,
	isEdit,
	disableStepDecrement,
	disableStepIncrement,
	articleOptions,
	updateField,
	onAdjustRegisteredCount
}: EventMetadataCardProps) {
	return (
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
				<FieldLabel htmlFor="event-featured" className="cursor-pointer md:col-span-2">
					<Field orientation="horizontal">
						<FieldContent>
							<FieldTitle>Featured event</FieldTitle>
							<FieldDescription>
								When enabled, this event appears in the featured spotlight on the public portal and
								is prioritized at the top of event listings.
							</FieldDescription>
						</FieldContent>
						<Switch
							id="event-featured"
							checked={values.featured}
							onCheckedChange={(checked) => updateField('featured', checked)}
						/>
					</Field>
				</FieldLabel>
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
					onAdjust={onAdjustRegisteredCount}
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
	);
}

interface EventProgramCardProps {
	values: EventFormInput;
	fieldErrors: EventFormErrors;
	isSaving: boolean;
	updateField: UpdateFieldFn;
}

export function EventProgramCard({
	values,
	fieldErrors,
	isSaving,
	updateField
}: EventProgramCardProps) {
	return (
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
	);
}

interface EventTaxonomyCardProps {
	values: EventFormInput;
	fieldErrors: EventFormErrors;
	isArchived: boolean;
	isSaving: boolean;
	categoryOptions: TaxonomyOption[];
	tagOptions: TaxonomyOption[];
	initialEvent?: PortalEvent;
	updateField: UpdateFieldFn;
	onSetLifecycleStatus: (status: EventStatusValue) => void;
	onToggleArchive: () => void;
}

export function EventTaxonomyCard({
	values,
	fieldErrors,
	isArchived,
	isSaving,
	categoryOptions,
	tagOptions,
	initialEvent,
	updateField,
	onSetLifecycleStatus,
	onToggleArchive
}: EventTaxonomyCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Taxonomy &amp; lifecycle</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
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
				<FieldSet disabled={isArchived}>
					<FieldLegend variant="label">Status</FieldLegend>
					<RadioGroup
						aria-label="Status"
						value={values.status}
						onValueChange={(value) => updateField('status', value as EventStatusValue)}
						disabled={isArchived}
						className="grid gap-2 sm:grid-cols-3"
					>
						{EVENT_STATUSES.map((value) => {
							const id = `event-status-${value}`;
							const description =
								value === 'draft'
									? 'Save privately while editing.'
									: value === 'published'
										? 'Visible on the public portal.'
										: 'Mark this event as cancelled.';
							return (
								<FieldLabel key={value} htmlFor={id}>
									<Field orientation="horizontal">
										<FieldContent>
											<FieldTitle>{EVENT_STATUS_LABELS[value]}</FieldTitle>
											<FieldDescription>{description}</FieldDescription>
										</FieldContent>
										<RadioGroupItem value={value} id={id} />
									</Field>
								</FieldLabel>
							);
						})}
					</RadioGroup>
					{isArchived ? (
						<FieldDescription>Restore this event before changing its status.</FieldDescription>
					) : null}
					{fieldErrors.status ? <FieldError>{fieldErrors.status}</FieldError> : null}
				</FieldSet>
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
					type="chip-group"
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
						onSetStatus={onSetLifecycleStatus}
						onToggleArchive={onToggleArchive}
					/>
				) : null}
			</CardContent>
		</Card>
	);
}

interface EventAuditCardProps {
	event: PortalEvent;
}

export function EventAuditCard({ event }: EventAuditCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Audit attribution</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 text-sm sm:grid-cols-2">
				<div>
					<div className="text-muted-foreground text-xs">Created by</div>
					<div className="font-mono text-xs">{event.createdBy ?? '—'}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Created at</div>
					<div>{formatAuditTimestamp(event.createdAt)}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Updated by</div>
					<div className="font-mono text-xs">{event.updatedBy ?? '—'}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Updated at</div>
					<div>{formatAuditTimestamp(event.updatedAt)}</div>
				</div>
			</CardContent>
		</Card>
	);
}
