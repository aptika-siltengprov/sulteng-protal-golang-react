import { FormField } from '@/components/common/forms';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldTitle
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { SULTENG_REGENCIES, type EventFormInput } from '../model';
import type { EventFormErrors, UpdateFieldFn } from './event-form-section-types';
import { EventRegisteredCountField } from './event-registered-count-field';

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
