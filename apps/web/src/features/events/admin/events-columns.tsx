import {
	RiAddLine,
	RiArchiveLine,
	RiCloseCircleLine,
	RiDraftLine,
	RiEditLine,
	RiGlobalLine,
	RiRestartLine,
	RiSubtractLine
} from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EVENT_ATTENDANCE_MODE_LABELS, EVENT_STATUS_LABELS, formatEventSchedule } from '../model';
import type { PortalEvent } from '../queries';

export interface EventColumnHandlers {
	onEdit: (event: PortalEvent) => void;
	onPublish: (event: PortalEvent) => void;
	onCancel: (event: PortalEvent) => void;
	onSetDraft: (event: PortalEvent) => void;
	onArchive: (event: PortalEvent) => void;
	onRestore: (event: PortalEvent) => void;
	onAdjustRegisteredCount: (event: PortalEvent, delta: number) => void;
	adjustingEventIds?: ReadonlySet<string>;
}

function statusBadgeVariant(status: PortalEvent['status']) {
	switch (status) {
		case 'published':
			return 'default' as const;
		case 'cancelled':
			return 'destructive' as const;
		default:
			return 'secondary' as const;
	}
}

export function getEventColumns(handlers: EventColumnHandlers): ColumnDef<PortalEvent>[] {
	return [
		{
			accessorKey: 'title',
			header: 'Title',
			meta: { searchable: true },
			cell: ({ row }) => {
				const event = row.original;
				return (
					<div className="min-w-0">
						<div className="truncate font-medium">{event.title}</div>
						<div className="text-muted-foreground truncate text-xs">{event.slug}</div>
					</div>
				);
			}
		},
		{
			accessorKey: 'startsAt',
			header: 'Schedule',
			cell: ({ row }) => {
				const event = row.original;
				const label = formatEventSchedule(event.startsAt, event.timezone, event.isAllDay);
				return (
					<div className="whitespace-nowrap">
						<div>{label}</div>
						<div className="text-muted-foreground text-xs">{event.timezone}</div>
					</div>
				);
			}
		},
		{
			accessorKey: 'attendanceMode',
			header: 'Mode',
			cell: ({ row }) => (
				<Badge variant="outline">{EVENT_ATTENDANCE_MODE_LABELS[row.original.attendanceMode]}</Badge>
			)
		},
		{
			id: 'seats',
			header: 'Seats',
			cell: ({ row }) => {
				const event = row.original;
				const hasCapacity = event.capacity !== null && event.capacity !== undefined;
				const label = hasCapacity
					? `${event.registeredCount} / ${event.capacity}`
					: String(event.registeredCount);
				const isBusy = handlers.adjustingEventIds?.has(event.id) ?? false;
				const disableDecrement = isBusy || Boolean(event.archivedAt) || event.registeredCount <= 0;
				const disableIncrement =
					isBusy ||
					Boolean(event.archivedAt) ||
					(hasCapacity && event.registeredCount >= event.capacity!);
				return (
					<div className="flex items-center gap-1.5 whitespace-nowrap">
						<span className="min-w-12 font-mono text-xs tabular-nums">{label}</span>
						<div className="flex items-center gap-1">
							<Button
								type="button"
								variant="outline"
								size="icon-xs"
								aria-label={`Decrease registered count for ${event.title}`}
								disabled={disableDecrement}
								onClick={(e) => {
									e.stopPropagation();
									handlers.onAdjustRegisteredCount(event, -1);
								}}
							>
								<RiSubtractLine className="size-3.5" />
							</Button>
							<Button
								type="button"
								variant="outline"
								size="icon-xs"
								aria-label={`Increase registered count for ${event.title}`}
								disabled={disableIncrement}
								onClick={(e) => {
									e.stopPropagation();
									handlers.onAdjustRegisteredCount(event, 1);
								}}
							>
								<RiAddLine className="size-3.5" />
							</Button>
						</div>
					</div>
				);
			}
		},
		{
			id: 'category',
			header: 'Category',
			cell: ({ row }) => {
				const category = row.original.category;
				if (!category) return <span className="text-muted-foreground text-xs">—</span>;
				return (
					<div className="flex items-center gap-1.5">
						<span>{category.name}</span>
						{category.status === 'archived' ? <Badge variant="outline">Archived</Badge> : null}
					</div>
				);
			}
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => {
				const event = row.original;
				return (
					<div className="flex items-center gap-1.5">
						<Badge variant={statusBadgeVariant(event.status)}>
							{EVENT_STATUS_LABELS[event.status]}
						</Badge>
						{event.archivedAt ? <Badge variant="outline">Archived</Badge> : null}
					</div>
				);
			}
		},
		{
			id: 'actions',
			meta: { actions: true, actionsMode: 'fixed' },
			cell: ({ row }) => {
				const event = row.original;
				const actions: TableAction<PortalEvent>[] = [
					{
						key: 'edit',
						label: 'Edit',
						icon: RiEditLine,
						onClick: (item) => handlers.onEdit(item)
					}
				];
				if (!event.archivedAt) {
					if (event.status !== 'published') {
						actions.push({
							key: 'publish',
							label: 'Publish',
							icon: RiGlobalLine,
							onClick: (item) => handlers.onPublish(item)
						});
					}
					if (event.status !== 'cancelled') {
						actions.push({
							key: 'cancel',
							label: 'Cancel',
							icon: RiCloseCircleLine,
							onClick: (item) => handlers.onCancel(item)
						});
					}
					if (event.status !== 'draft') {
						actions.push({
							key: 'draft',
							label: 'Set draft',
							icon: RiDraftLine,
							onClick: (item) => handlers.onSetDraft(item)
						});
					}
					actions.push({
						key: 'archive',
						label: 'Archive',
						icon: RiArchiveLine,
						onClick: (item) => handlers.onArchive(item)
					});
				} else {
					actions.push({
						key: 'restore',
						label: 'Restore',
						icon: RiRestartLine,
						onClick: (item) => handlers.onRestore(item)
					});
				}
				return (
					<TableActions row={event} mode="fixed" actions={actions} maxVisible={actions.length} />
				);
			}
		}
	];
}
