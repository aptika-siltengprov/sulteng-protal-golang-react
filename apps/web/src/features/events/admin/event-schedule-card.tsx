import { FormField } from '@/components/common/forms';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import {
	EVENT_ATTENDANCE_MODE_LABELS,
	EVENT_ATTENDANCE_MODES,
	type EventAttendanceModeValue,
	type EventFormInput
} from '../model';
import { EventDateRangePicker } from './event-date-range-picker';
import type { EventFormErrors, UpdateFieldFn } from './event-form-section-types';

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
