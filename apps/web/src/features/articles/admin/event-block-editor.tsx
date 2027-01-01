import { RiAddLine, RiCloseLine } from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { FormField } from '@/components/common/forms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { listEventsQueryOptions, type PortalEvent } from '@/features/events';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { ArticleEventBlock } from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

const EVENT_LAYOUT_OPTIONS: Array<{ value: 'featured' | 'compact'; label: string }> = [
	{ value: 'featured', label: 'Featured' },
	{ value: 'compact', label: 'Compact' }
];

function EventSearchResultItem({
	event,
	disabled,
	onAdd
}: {
	event: PortalEvent;
	disabled: boolean;
	onAdd: () => void;
}) {
	return (
		<div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
			<div className="min-w-0">
				<div className="truncate font-medium">{event.title}</div>
				<div className="text-muted-foreground truncate text-xs">
					{event.venueName || event.attendanceMode} · {event.status}
				</div>
			</div>
			<Button
				type="button"
				variant="outline"
				size="sm"
				aria-label={`Add ${event.title}`}
				disabled={disabled}
				onClick={onAdd}
			>
				<RiAddLine />
				Add
			</Button>
		</div>
	);
}

export function EventBlockEditor({
	block,
	disabled,
	errors,
	client,
	onChange
}: {
	block: ArticleEventBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onChange: (next: ArticleEventBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const [search, setSearch] = useState('');
	const [cachedLabels, setCachedLabels] = useState<Record<string, string>>({});

	const eventsQuery = useQuery(
		listEventsQueryOptions(
			{
				search: search.trim() || undefined,
				archived: false,
				page: 1,
				pageSize: 20
			},
			client
		)
	);

	const availableEvents = (eventsQuery.data?.items ?? []).filter(
		(event) => !block.eventIds.includes(event.id)
	);
	const eventsById = new Map((eventsQuery.data?.items ?? []).map((event) => [event.id, event]));

	const handleAddEvent = (event: PortalEvent) => {
		if (block.eventIds.includes(event.id)) return;
		setCachedLabels((prev) => ({ ...prev, [event.id]: event.title }));
		onChange({ ...block, eventIds: [...block.eventIds, event.id] });
	};

	const handleRemoveEvent = (eventId: string) => {
		onChange({ ...block, eventIds: block.eventIds.filter((id) => id !== eventId) });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px]">
				<FormField
					id={`${prefix}-title`}
					label="Event section title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="e.g. Agenda Terkait"
					disabled={disabled}
					error={errors.eventIds}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="Event section subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
				<FormField<'featured' | 'compact'>
					id={`${prefix}-layout`}
					label="Event layout"
					type="select"
					options={EVENT_LAYOUT_OPTIONS}
					value={block.layout ?? 'featured'}
					onValueChange={(value: 'featured' | 'compact') => onChange({ ...block, layout: value })}
					disabled={disabled}
				/>
			</div>

			{block.eventIds.length > 0 ? (
				<div className="space-y-2">
					<div className="text-xs font-medium">Selected events ({block.eventIds.length})</div>
					<div className="flex flex-wrap gap-2">
						{block.eventIds.map((eventId) => {
							const label = cachedLabels[eventId] ?? eventsById.get(eventId)?.title ?? eventId;
							return (
								<Badge key={eventId} variant="secondary" className="gap-1 pr-1">
									<span>{label}</span>
									<Button
										type="button"
										variant="ghost"
										size="icon-xs"
										aria-label={`Remove ${label}`}
										disabled={disabled}
										onClick={() => handleRemoveEvent(eventId)}
									>
										<RiCloseLine />
									</Button>
								</Badge>
							);
						})}
					</div>
				</div>
			) : null}

			<FormField
				id={`${prefix}-event-search`}
				label="Search events"
				value={search}
				onValueChange={setSearch}
				placeholder="Type event title to filter..."
				disabled={disabled}
			/>

			<div className="max-h-56 divide-y overflow-y-auto rounded-md border">
				{eventsQuery.isPending ? (
					<div className="text-muted-foreground p-3 text-xs">Loading events...</div>
				) : eventsQuery.isError ? (
					<div className="text-destructive p-3 text-xs">{eventsQuery.error.message}</div>
				) : availableEvents.length === 0 ? (
					<div className="text-muted-foreground p-3 text-xs">No matching events found.</div>
				) : (
					availableEvents.map((event) => (
						<EventSearchResultItem
							key={event.id}
							event={event}
							disabled={disabled}
							onAdd={() => handleAddEvent(event)}
						/>
					))
				)}
			</div>
		</div>
	);
}
