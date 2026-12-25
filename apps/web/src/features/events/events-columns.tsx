import {
	RiArchiveLine,
	RiCloseCircleLine,
	RiDraftLine,
	RiEditLine,
	RiGlobalLine,
	RiRestartLine
} from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Badge } from '@/components/ui/badge';
import { EVENT_ATTENDANCE_MODE_LABELS, EVENT_STATUS_LABELS } from './model';
import type { PortalEvent } from './queries';

export interface EventColumnHandlers {
	onEdit: (event: PortalEvent) => void;
	onPublish: (event: PortalEvent) => void;
	onCancel: (event: PortalEvent) => void;
	onSetDraft: (event: PortalEvent) => void;
	onArchive: (event: PortalEvent) => void;
	onRestore: (event: PortalEvent) => void;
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
				const date = new Date(event.startsAt);
				const label = Number.isNaN(date.getTime())
					? event.startsAt
					: format(date, event.isAllDay ? 'MMM d, yyyy' : 'MMM d, yyyy HH:mm');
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
			id: 'category',
			header: 'Category',
			cell: ({ row }) => {
				const category = row.original.category;
				if (!category) return <span className="text-muted-foreground text-xs">—</span>;
				return (
					<div className="flex items-center gap-1.5">
						<span>{category.name}</span>
						{category.status === 'archived' ? (
							<Badge variant="outline" className="text-[10px]">
								Archived
							</Badge>
						) : null}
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
