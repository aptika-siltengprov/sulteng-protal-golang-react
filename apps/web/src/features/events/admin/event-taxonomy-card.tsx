import { FormField } from '@/components/common/forms';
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
import type { TaxonomyOption } from '@/features/taxonomy';
import {
	EVENT_STATUS_LABELS,
	EVENT_STATUSES,
	type EventFormInput,
	type EventStatusValue
} from '../model';
import type { PortalEvent } from '../queries';
import type { EventFormErrors, UpdateFieldFn } from './event-form-section-types';
import { EventLifecycleActions } from './event-lifecycle-actions';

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
