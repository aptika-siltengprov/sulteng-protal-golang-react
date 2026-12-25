import { RiArchiveLine, RiDeleteBinLine, RiPencilLine, RiRestartLine } from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Badge } from '@/components/ui/badge';
import { TAG_STATUS_LABELS, type TaxonomyActionKind } from './model';
import type { Tag, TagStatus } from './queries';

const statusBadgeVariant: Record<TagStatus, 'default' | 'secondary'> = {
	active: 'default',
	archived: 'secondary'
};

export interface GetTagColumnsOptions {
	onEdit: (tag: Tag) => void;
	onConfirmAction: (kind: TaxonomyActionKind, tag: Tag) => void;
}

export function getTagColumns({ onEdit, onConfirmAction }: GetTagColumnsOptions): ColumnDef<Tag>[] {
	return [
		{
			accessorKey: 'name',
			header: 'Name',
			meta: { searchable: true },
			cell: ({ row }) => {
				const tag = row.original;
				return (
					<div className="flex flex-col">
						<span className="font-medium">{tag.name}</span>
						{tag.description ? (
							<span className="text-muted-foreground line-clamp-1 text-xs">{tag.description}</span>
						) : null}
					</div>
				);
			}
		},
		{
			accessorKey: 'slug',
			header: 'Slug',
			meta: { searchable: true },
			cell: ({ row }) => (
				<code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
					{row.original.slug}
				</code>
			)
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => (
				<Badge variant={statusBadgeVariant[row.original.status]}>
					{TAG_STATUS_LABELS[row.original.status]}
				</Badge>
			)
		},
		{
			accessorKey: 'usageCount',
			header: 'Usage',
			cell: ({ row }) => (
				<span className="text-muted-foreground tabular-nums">{row.original.usageCount}</span>
			)
		},
		{
			id: 'actions',
			meta: { actions: true, actionsMode: 'fixed' },
			cell: ({ row }) => {
				const tag = row.original;
				const actions: TableAction<Tag>[] = [
					{
						key: 'edit',
						label: 'Edit',
						icon: RiPencilLine,
						onClick: (item) => onEdit(item)
					},
					tag.status === 'active'
						? {
								key: 'archive',
								label: 'Archive',
								icon: RiArchiveLine,
								onClick: (item) => onConfirmAction('archive', item)
							}
						: {
								key: 'restore',
								label: 'Restore',
								icon: RiRestartLine,
								onClick: (item) => onConfirmAction('restore', item)
							},
					{
						key: 'delete',
						label: 'Delete',
						icon: RiDeleteBinLine,
						variant: 'danger',
						onClick: (item) => onConfirmAction('delete', item)
					}
				];

				return (
					<TableActions row={tag} actions={actions} mode="fixed" maxVisible={actions.length} />
				);
			}
		}
	];
}
