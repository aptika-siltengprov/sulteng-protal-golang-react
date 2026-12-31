import { RiCalendarLine } from '@remixicon/react';
import {
	addDays,
	format,
	isValid,
	nextFriday,
	nextMonday,
	nextSaturday,
	nextSunday,
	nextThursday,
	nextTuesday,
	nextWednesday,
	parse,
	startOfDay
} from 'date-fns';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/components/ui/input-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { EventTimeSelect } from './event-time-select';

export interface EventDateRangePickerProps {
	startsAt: string;
	endsAt: string;
	isAllDay: boolean;
	startsAtError?: string;
	endsAtError?: string;
	onRangeChange: (next: { startsAt: string; endsAt: string }) => void;
}

const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '17:00';

const WEEKDAY_HELPERS: Record<string, (date: Date) => Date> = {
	monday: nextMonday,
	tuesday: nextTuesday,
	wednesday: nextWednesday,
	thursday: nextThursday,
	friday: nextFriday,
	saturday: nextSaturday,
	sunday: nextSunday
};

const DATE_PARSE_FORMATS = [
	'yyyy-MM-dd',
	'MMM d, yyyy',
	'MMMM d, yyyy',
	'MMM d yyyy',
	'MMMM d yyyy',
	'd MMM yyyy',
	'd MMMM yyyy',
	'MM/dd/yyyy',
	'dd/MM/yyyy'
];

function splitDateTime(value: string): { date: Date | undefined; time: string } {
	const trimmed = value.trim();
	if (!trimmed) return { date: undefined, time: '' };
	const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(trimmed);
	if (!match) {
		const parsed = new Date(trimmed);
		return { date: isValid(parsed) ? startOfDay(parsed) : undefined, time: '' };
	}
	const [, year, month, day, time = ''] = match;
	const date = new Date(Number(year), Number(month) - 1, Number(day));
	return { date: isValid(date) ? startOfDay(date) : undefined, time };
}

function combineDateTime(date: Date, time: string): string {
	const datePart = format(date, 'yyyy-MM-dd');
	return `${datePart}T${time}`;
}

function parseSingleNaturalDate(raw: string, baseDate = new Date()): Date | undefined {
	const normalized = raw.trim().toLowerCase();
	if (!normalized) return undefined;

	const today = startOfDay(baseDate);
	if (normalized === 'today') return today;
	if (normalized === 'tomorrow') return addDays(today, 1);
	if (normalized === 'yesterday') return addDays(today, -1);
	if (normalized === 'next week') return addDays(today, 7);

	const inDaysMatch = /^in\s+(\d+)\s+days?$/.exec(normalized);
	if (inDaysMatch) {
		return addDays(today, Number(inDaysMatch[1]));
	}

	const nextWeekdayMatch =
		/^next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.exec(normalized);
	if (nextWeekdayMatch) {
		const fn = WEEKDAY_HELPERS[nextWeekdayMatch[1]!];
		return fn ? startOfDay(fn(today)) : undefined;
	}

	const dateTimeMatch = /^(\d{4}-\d{2}-\d{2})t(\d{2}:\d{2})$/i.exec(raw.trim());
	if (dateTimeMatch) {
		const parsed = parse(dateTimeMatch[1]!, 'yyyy-MM-dd', today);
		return isValid(parsed) ? startOfDay(parsed) : undefined;
	}

	for (const fmt of DATE_PARSE_FORMATS) {
		const parsed = parse(raw.trim(), fmt, today);
		if (isValid(parsed)) {
			return startOfDay(parsed);
		}
	}

	const fallback = new Date(raw.trim());
	return isValid(fallback) ? startOfDay(fallback) : undefined;
}

function extractInlineTime(raw: string): string | undefined {
	const match = /t(\d{2}:\d{2})$/i.exec(raw.trim());
	return match ? match[1] : undefined;
}

function parseNaturalDateRange(raw: string): {
	from?: Date;
	to?: Date;
	fromTime?: string;
	toTime?: string;
} {
	const trimmed = raw.trim();
	if (!trimmed) return {};

	const parts = trimmed.split(/\s+(?:to|–|—)\s+|\s+-\s+/i);
	if (parts.length >= 2) {
		const fromRaw = parts[0]!.trim();
		const toRaw = parts[1]!.trim();
		const from = parseSingleNaturalDate(fromRaw);
		const to = parseSingleNaturalDate(toRaw);
		if (from) {
			return {
				from,
				to,
				fromTime: extractInlineTime(fromRaw),
				toTime: extractInlineTime(toRaw)
			};
		}
	}

	const single = parseSingleNaturalDate(trimmed);
	if (single) {
		return {
			from: single,
			fromTime: extractInlineTime(trimmed)
		};
	}

	return {};
}

function formatRangeDisplay(from?: Date, to?: Date): string {
	if (!from) return '';
	if (!to || format(from, 'yyyy-MM-dd') === format(to, 'yyyy-MM-dd')) {
		return format(from, 'MMM d, yyyy');
	}
	return `${format(from, 'MMM d, yyyy')} - ${format(to, 'MMM d, yyyy')}`;
}

export function EventDateRangePicker({
	startsAt,
	endsAt,
	isAllDay,
	startsAtError,
	endsAtError,
	onRangeChange
}: EventDateRangePickerProps) {
	const [open, setOpen] = useState(false);
	const [draftText, setDraftText] = useState<string | null>(null);

	const startParts = splitDateTime(startsAt);
	const endParts = splitDateTime(endsAt);

	const selectedRange: DateRange | undefined = startParts.date
		? { from: startParts.date, to: endParts.date }
		: undefined;

	const startTime = startParts.time || (isAllDay ? '00:00' : DEFAULT_START_TIME);
	const endTime = endParts.time || (isAllDay ? '23:59' : DEFAULT_END_TIME);

	const displayText = draftText ?? formatRangeDisplay(startParts.date, endParts.date);
	const errorMessage = startsAtError ?? endsAtError;

	function applyRange(
		from: Date | undefined,
		to: Date | undefined,
		nextStartTime = startTime,
		nextEndTime = endTime
	) {
		if (!from) {
			onRangeChange({ startsAt: '', endsAt: '' });
			return;
		}
		const resolvedStartTime = isAllDay ? '00:00' : nextStartTime || DEFAULT_START_TIME;
		const resolvedEndTime = isAllDay ? '23:59' : nextEndTime || DEFAULT_END_TIME;
		onRangeChange({
			startsAt: combineDateTime(from, resolvedStartTime),
			endsAt: to ? combineDateTime(to, resolvedEndTime) : ''
		});
	}

	function handleTextChange(value: string) {
		setDraftText(value);
		if (!value.trim()) {
			onRangeChange({ startsAt: '', endsAt: '' });
			return;
		}
		const parsed = parseNaturalDateRange(value);
		if (parsed.from) {
			applyRange(parsed.from, parsed.to, parsed.fromTime ?? startTime, parsed.toTime ?? endTime);
		}
	}

	function handleCalendarSelect(range: DateRange | undefined) {
		setDraftText(null);
		applyRange(range?.from, range?.to);
	}

	function handleStartTimeChange(nextTime: string) {
		if (!startParts.date) return;
		onRangeChange({
			startsAt: combineDateTime(startParts.date, nextTime || DEFAULT_START_TIME),
			endsAt
		});
	}

	function handleEndTimeChange(nextTime: string) {
		const targetDate = endParts.date ?? startParts.date;
		if (!targetDate) return;
		onRangeChange({
			startsAt,
			endsAt: combineDateTime(targetDate, nextTime || DEFAULT_END_TIME)
		});
	}

	return (
		<div className="flex flex-col gap-3">
			<Field data-invalid={Boolean(errorMessage)}>
				<FieldLabel htmlFor="event-date-range">Event dates</FieldLabel>
				<InputGroup>
					<InputGroupInput
						id="event-date-range"
						value={displayText}
						placeholder="Tomorrow or Jun 1, 2027 - Jun 3, 2027"
						aria-invalid={Boolean(errorMessage)}
						aria-describedby={
							errorMessage ? 'event-date-range-error' : 'event-date-range-description'
						}
						onChange={(e) => handleTextChange(e.target.value)}
						onBlur={() => setDraftText(null)}
						onKeyDown={(e) => {
							if (e.key === 'ArrowDown') {
								e.preventDefault();
								setOpen(true);
							}
						}}
					/>
					<InputGroupAddon align="inline-end">
						<Popover open={open} onOpenChange={setOpen}>
							<PopoverTrigger
								render={
									<InputGroupButton
										size="icon-xs"
										variant="ghost"
										aria-label="Open calendar range picker"
									/>
								}
							>
								<RiCalendarLine />
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0" align="end">
								<Calendar
									mode="range"
									numberOfMonths={2}
									selected={selectedRange}
									defaultMonth={startParts.date}
									onSelect={handleCalendarSelect}
								/>
							</PopoverContent>
						</Popover>
					</InputGroupAddon>
				</InputGroup>
				{errorMessage ? (
					<FieldError id="event-date-range-error">{errorMessage}</FieldError>
				) : (
					<FieldDescription id="event-date-range-description">
						{startParts.date
							? endParts.date
								? `Scheduled from ${format(startParts.date, 'PPP')} to ${format(endParts.date, 'PPP')}.`
								: `Starts on ${format(startParts.date, 'PPP')}.`
							: 'Type a date or range (e.g. "tomorrow", "in 3 days", "2027-06-01 to 2027-06-03") or open the calendar.'}
					</FieldDescription>
				)}
			</Field>

			{!isAllDay ? (
				<div className="grid gap-3 sm:grid-cols-2">
					<Field data-invalid={Boolean(startsAtError)}>
						<FieldLabel htmlFor="event-start-time">Start time</FieldLabel>
						<EventTimeSelect
							id="event-start-time"
							value={startParts.time || (startParts.date ? DEFAULT_START_TIME : '')}
							disabled={!startParts.date}
							invalid={Boolean(startsAtError)}
							onChange={handleStartTimeChange}
						/>
					</Field>
					<Field data-invalid={Boolean(endsAtError)}>
						<FieldLabel htmlFor="event-end-time">End time (optional)</FieldLabel>
						<EventTimeSelect
							id="event-end-time"
							value={endParts.time || (endParts.date ? DEFAULT_END_TIME : '')}
							disabled={!startParts.date}
							invalid={Boolean(endsAtError)}
							onChange={handleEndTimeChange}
						/>
					</Field>
				</div>
			) : null}
		</div>
	);
}
