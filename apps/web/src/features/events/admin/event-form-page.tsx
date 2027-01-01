import { RiArrowLeftLine, RiErrorWarningLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { canManageEvents, type StaffMember } from '@/features/auth';
import {
	TaxonomyApiError,
	mergeTaxonomyOptions,
	type TaxonomyOptionSource
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { cn } from '@/lib/utils';
import {
	EventAuditCard,
	EventDetailsCard,
	EventMetadataCard,
	EventProgramCard,
	EventScheduleCard,
	EventTaxonomyCard
} from './event-form-sections';
import { EventLookupErrorAlert } from './event-lookup-error-alert';
import { EventPreviewPanel } from './event-preview-panel';
import { useEventForm } from './use-event-form';
import { useEventFormQueries } from './use-event-form-queries';
import { isSlugChangeWarningVisible } from '../model';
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
	const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');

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

	const availableArticles = useMemo(() => {
		const map = new Map<string, EventRelatedArticleRef>();
		for (const article of articles) {
			map.set(article.id, article);
		}
		if (initialEvent?.relatedArticle && !map.has(initialEvent.relatedArticle.id)) {
			map.set(initialEvent.relatedArticle.id, initialEvent.relatedArticle);
		}
		return map;
	}, [articles, initialEvent]);

	const articleOptions = useMemo(
		() =>
			Array.from(availableArticles.values()).map((article) => ({
				value: article.id,
				label: article.title
			})),
		[availableArticles]
	);

	const selectedRelatedArticle = values.relatedArticleId
		? (availableArticles.get(values.relatedArticleId) ?? null)
		: null;

	const showSlugWarning = isSlugChangeWarningVisible(
		initialEvent?.status,
		initialEvent?.slug,
		values.slug
	);

	return (
		<>
			<HeaderActions>
				<Button type="button" variant="secondary" onClick={onBack} disabled={isSaving}>
					<RiArrowLeftLine className="size-4" />
					Back to events
				</Button>
				<Button type="submit" form="event-editor-form" disabled={isSaving}>
					{isSaving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
				</Button>
			</HeaderActions>

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine className="size-4" />
					<AlertTitle>Unable to save event</AlertTitle>
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			<Tabs
				value={mobileTab}
				onValueChange={(next) => setMobileTab(next as 'edit' | 'preview')}
				className="lg:hidden"
			>
				<TabsList>
					<TabsTrigger value="edit">Edit</TabsTrigger>
					<TabsTrigger value="preview">Preview</TabsTrigger>
				</TabsList>
			</Tabs>

			<div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
				<form
					id="event-editor-form"
					onSubmit={(e) => void submit(e)}
					className={cn('space-y-6', mobileTab === 'preview' && 'hidden lg:block')}
					noValidate
				>
					<EventDetailsCard
						values={values}
						fieldErrors={fieldErrors}
						isSaving={isSaving}
						showSlugWarning={showSlugWarning}
						currentStatus={initialEvent?.status}
						updateField={updateField}
					/>

					<EventScheduleCard values={values} fieldErrors={fieldErrors} updateField={updateField} />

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
				</form>

				<aside
					className={cn(
						'lg:sticky lg:top-4 lg:flex lg:max-h-[calc(100vh-2rem)] lg:flex-col',
						mobileTab === 'edit' && 'hidden lg:flex'
					)}
				>
					<EventPreviewPanel
						className="lg:max-h-[calc(100vh-2rem)]"
						values={values}
						categoryLabel={categoryOptions.find((cat) => cat.id === values.categoryId)?.name}
						tags={tagOptions
							.filter((tag) => values.tagIds.includes(tag.id))
							.map((tag) => ({
								id: tag.id,
								name: tag.name,
								slug: tag.id,
								status: tag.archived ? 'archived' : 'active'
							}))}
						relatedArticle={selectedRelatedArticle}
					/>
				</aside>
			</div>
		</>
	);
}
