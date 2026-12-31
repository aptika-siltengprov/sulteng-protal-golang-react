import { RiArrowLeftLine, RiArrowRightLine, RiErrorWarningLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageEvents, type StaffMember } from '@/features/auth';
import {
	TaxonomyApiError,
	mergeTaxonomyOptions,
	type TaxonomyOptionSource
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	EventAuditCard,
	EventDetailsCard,
	EventMetadataCard,
	EventProgramCard,
	EventScheduleCard,
	EventTaxonomyCard
} from './event-form-sections';
import {
	EVENT_FORM_STEPS,
	EventFormStepper,
	findFirstErrorStepIndex,
	getStepErrors
} from './event-form-stepper';
import { EventLookupErrorAlert } from './event-lookup-error-alert';
import { useEventForm } from './use-event-form';
import { useEventFormQueries } from './use-event-form-queries';
import { isSlugChangeWarningVisible, validateEventForm } from '../model';
import { EventApiError, type EventRelatedArticleRef, type PortalEvent } from '../queries';

export interface EventFormPageProps {
	currentStaff: StaffMember;
	eventId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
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
		setFieldErrors,
		setLifecycleStatus,
		toggleArchive,
		adjustRegisteredCount,
		submit
	} = useEventForm({ initialEvent, client, onSaved, onSessionExpired });

	const [currentStep, setCurrentStep] = useState(0);
	const currentStepId = EVENT_FORM_STEPS[currentStep]?.id ?? 'details';
	const isFirstStep = currentStep === 0;
	const isLastStep = currentStep === EVENT_FORM_STEPS.length - 1;

	function handleNextStep() {
		const validation = validateEventForm(values);
		if (!validation.success) {
			const stepErrors = getStepErrors(currentStep, validation.errors);
			if (Object.keys(stepErrors).length > 0) {
				setFieldErrors((prev) => ({ ...prev, ...stepErrors }));
				return;
			}
		}
		setCurrentStep((prev) => Math.min(prev + 1, EVENT_FORM_STEPS.length - 1));
	}

	function handlePreviousStep() {
		setCurrentStep((prev) => Math.max(prev - 1, 0));
	}

	async function handleFormSubmit(event: React.FormEvent) {
		const errors = await submit(event);
		if (!isEdit && errors) {
			const firstErrorStep = findFirstErrorStepIndex(errors);
			if (firstErrorStep >= 0) {
				setCurrentStep(firstErrorStep);
			}
		}
	}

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

			<form
				id="event-editor-form"
				onSubmit={(e) => void handleFormSubmit(e)}
				className="flex flex-col gap-6"
			>
				{serverError ? (
					<Alert variant="destructive">
						<RiErrorWarningLine className="size-4" />
						<AlertTitle>Unable to save event</AlertTitle>
						<AlertDescription>{serverError}</AlertDescription>
					</Alert>
				) : null}

				{isEdit ? (
					<>
						<EventDetailsCard
							values={values}
							fieldErrors={fieldErrors}
							isSaving={isSaving}
							showSlugWarning={showSlugWarning}
							currentStatus={initialEvent?.status}
							updateField={updateField}
						/>

						<EventScheduleCard
							values={values}
							fieldErrors={fieldErrors}
							updateField={updateField}
						/>

						<EventMetadataCard
							values={values}
							fieldErrors={fieldErrors}
							isEdit={isEdit}
							disableStepDecrement={disableStepDecrement}
							disableStepIncrement={disableStepIncrement}
							articleOptions={articleOptions}
							updateField={updateField}
							onAdjustRegisteredCount={(delta) => void adjustRegisteredCount(delta)}
						/>

						<EventProgramCard
							values={values}
							fieldErrors={fieldErrors}
							isSaving={isSaving}
							updateField={updateField}
						/>

						<EventTaxonomyCard
							values={values}
							fieldErrors={fieldErrors}
							isArchived={isArchived}
							isSaving={isSaving}
							categoryOptions={categoryOptions}
							tagOptions={tagOptions}
							initialEvent={initialEvent}
							updateField={updateField}
							onSetLifecycleStatus={(status) => void setLifecycleStatus(status)}
							onToggleArchive={() => void toggleArchive()}
						/>

						{initialEvent ? <EventAuditCard event={initialEvent} /> : null}
					</>
				) : (
					<div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
						<EventFormStepper
							currentStep={currentStep}
							errors={fieldErrors}
							onStepSelect={setCurrentStep}
						/>

						<div className="flex min-w-0 flex-col gap-4">
							{currentStepId === 'details' ? (
								<EventDetailsCard
									values={values}
									fieldErrors={fieldErrors}
									isSaving={isSaving}
									showSlugWarning={showSlugWarning}
									currentStatus={initialEvent?.status}
									updateField={updateField}
								/>
							) : null}

							{currentStepId === 'schedule' ? (
								<EventScheduleCard
									values={values}
									fieldErrors={fieldErrors}
									updateField={updateField}
								/>
							) : null}

							{currentStepId === 'metadata' ? (
								<EventMetadataCard
									values={values}
									fieldErrors={fieldErrors}
									isEdit={isEdit}
									disableStepDecrement={disableStepDecrement}
									disableStepIncrement={disableStepIncrement}
									articleOptions={articleOptions}
									updateField={updateField}
									onAdjustRegisteredCount={(delta) => void adjustRegisteredCount(delta)}
								/>
							) : null}

							{currentStepId === 'program' ? (
								<EventProgramCard
									values={values}
									fieldErrors={fieldErrors}
									isSaving={isSaving}
									updateField={updateField}
								/>
							) : null}

							{currentStepId === 'taxonomy' ? (
								<EventTaxonomyCard
									values={values}
									fieldErrors={fieldErrors}
									isArchived={isArchived}
									isSaving={isSaving}
									categoryOptions={categoryOptions}
									tagOptions={tagOptions}
									initialEvent={initialEvent}
									updateField={updateField}
									onSetLifecycleStatus={(status) => void setLifecycleStatus(status)}
									onToggleArchive={() => void toggleArchive()}
								/>
							) : null}

							<div className="flex items-center justify-between gap-3">
								<Button
									type="button"
									variant="outline"
									disabled={isFirstStep || isSaving}
									onClick={handlePreviousStep}
								>
									<RiArrowLeftLine data-icon="inline-start" />
									Previous
								</Button>
								{isLastStep ? (
									<Button type="submit" disabled={isSaving}>
										{isSaving ? 'Saving...' : 'Create event'}
									</Button>
								) : (
									<Button type="button" onClick={handleNextStep} disabled={isSaving}>
										Next
										<RiArrowRightLine data-icon="inline-end" />
									</Button>
								)}
							</div>
						</div>
					</div>
				)}
			</form>
		</>
	);
}
