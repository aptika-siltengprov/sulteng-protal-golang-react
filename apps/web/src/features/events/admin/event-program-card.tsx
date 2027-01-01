import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { EventFormInput } from '../model';
import type { EventFormErrors, UpdateFieldFn } from './event-form-section-types';
import { EventRundownEditor } from './event-rundown-editor';
import { EventSpeakersEditor } from './event-speakers-editor';
import { EventStringListEditor } from './event-string-list-editor';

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
