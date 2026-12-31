import { RiCheckLine, RiErrorWarningLine } from '@remixicon/react';
import { cn } from '@/lib/utils';
import type { EventFormInput } from '../model';

export type EventFormStepId = 'details' | 'schedule' | 'metadata' | 'program' | 'taxonomy';

export interface EventFormStepDefinition {
	id: EventFormStepId;
	label: string;
	description: string;
	fields: readonly (keyof EventFormInput)[];
}

export const EVENT_FORM_STEPS: readonly EventFormStepDefinition[] = [
	{
		id: 'details',
		label: 'Details',
		description: 'Title, slug, summary & description',
		fields: ['title', 'slug', 'summary', 'description']
	},
	{
		id: 'schedule',
		label: 'Schedule & attendance',
		description: 'Dates, timezone, venue or online URL',
		fields: [
			'startsAt',
			'endsAt',
			'isAllDay',
			'timezone',
			'attendanceMode',
			'venueName',
			'venueAddress',
			'onlineUrl'
		]
	},
	{
		id: 'metadata',
		label: 'Metadata & links',
		description: 'Organizer, registration, featured & seats',
		fields: [
			'organizer',
			'contactInfo',
			'registrationUrl',
			'coverImageUrl',
			'imageAlt',
			'feeLabel',
			'regency',
			'featured',
			'capacity',
			'registeredCount',
			'relatedArticleId'
		]
	},
	{
		id: 'program',
		label: 'Program & info',
		description: 'Rundown, speakers, requirements & benefits',
		fields: ['rundown', 'speakers', 'requirements', 'benefits']
	},
	{
		id: 'taxonomy',
		label: 'Taxonomy & status',
		description: 'Category, tags & publishing status',
		fields: ['categoryId', 'tagIds', 'status', 'cancellationReason']
	}
];

export function findFirstErrorStepIndex(errors: Record<string, string>): number {
	const errorKeys = Object.keys(errors);
	if (errorKeys.length === 0) return -1;
	return EVENT_FORM_STEPS.findIndex((step) => step.fields.some((field) => field in errors));
}

export function getStepErrors(
	stepIndex: number,
	errors: Record<string, string>
): Record<string, string> {
	const step = EVENT_FORM_STEPS[stepIndex];
	if (!step) return {};
	const next: Record<string, string> = {};
	for (const field of step.fields) {
		if (errors[field]) {
			next[field] = errors[field]!;
		}
	}
	return next;
}

interface EventFormStepperProps {
	currentStep: number;
	errors: Record<string, string>;
	onStepSelect: (stepIndex: number) => void;
}

export function EventFormStepper({ currentStep, errors, onStepSelect }: EventFormStepperProps) {
	const progressPercent = Math.round(((currentStep + 1) / EVENT_FORM_STEPS.length) * 100);

	return (
		<nav
			aria-label="Event creation steps"
			className="bg-card flex flex-col gap-3 rounded-lg border p-4"
		>
			<div className="flex items-center justify-between gap-2">
				<span className="text-muted-foreground text-xs font-medium">
					Step {currentStep + 1} of {EVENT_FORM_STEPS.length}
				</span>
				<span className="text-muted-foreground font-mono text-xs">{progressPercent}%</span>
			</div>
			<div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
				<div
					className="bg-primary h-full rounded-full transition-all duration-300"
					style={{ width: `${progressPercent}%` }}
				/>
			</div>
			<ol className="flex flex-col gap-2">
				{EVENT_FORM_STEPS.map((step, index) => {
					const hasError = step.fields.some((field) => Boolean(errors[field]));
					const isCurrent = index === currentStep;
					const isCompleted = index < currentStep && !hasError;

					return (
						<li key={step.id}>
							<button
								type="button"
								aria-current={isCurrent ? 'step' : undefined}
								onClick={() => onStepSelect(index)}
								className={cn(
									'flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors',
									hasError
										? 'border-destructive/50 bg-destructive/5 text-destructive'
										: isCurrent
											? 'border-primary bg-primary/5 text-foreground shadow-xs'
											: isCompleted
												? 'border-border bg-muted/40 text-foreground hover:bg-muted/70'
												: 'hover:bg-muted/40 text-muted-foreground border-transparent'
								)}
							>
								<div className="min-w-0">
									<div className="truncate text-sm font-medium">{step.label}</div>
									<div className="text-muted-foreground truncate text-[11px]">
										{step.description}
									</div>
								</div>
								<span
									className={cn(
										'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
										hasError
											? 'bg-destructive text-destructive-foreground'
											: isCurrent
												? 'bg-primary text-primary-foreground'
												: isCompleted
													? 'bg-primary/15 text-primary'
													: 'bg-muted text-muted-foreground'
									)}
								>
									{hasError ? (
										<RiErrorWarningLine className="size-3" />
									) : isCompleted ? (
										<RiCheckLine className="size-3" />
									) : (
										index + 1
									)}
								</span>
							</button>
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
