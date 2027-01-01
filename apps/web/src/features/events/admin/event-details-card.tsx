import { FormField } from '@/components/common/forms';
import { RichTextEditor } from '@/components/common/rich-text';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { EventFormInput } from '../model';
import type { PortalEvent } from '../queries';
import type { EventFormErrors, UpdateFieldFn } from './event-form-section-types';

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
