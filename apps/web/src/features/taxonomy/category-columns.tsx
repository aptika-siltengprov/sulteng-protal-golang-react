import { RiArchiveLine, RiDeleteBinLine, RiPencilLine, RiRestartLine } from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_STATUS_LABELS, CONTENT_TYPE_LABELS, type TaxonomyActionKind } from './model';
import type { Category, CategoryStatus } from './queries';

const statusBadgeVariant: Record<CategoryStatus, 'default' | 'secondary'> = {
	active: 'default',
	archived: 'secondary'
};

export interface GetCategoryColumnsOptions {
	onEdit: (category: Category) => void;
	onConfirmAction: (kind: TaxonomyActionKind, category: Category) => void;
}

export function getCategoryColumns({
	onEdit,
	onConfirmAction
}: GetCategoryColumnsOptions): ColumnDef<Category>[] {
	return [
		{
			accessorKey: 'name',
			header: 'Name',
			meta: { searchable: true },
			cell: ({ row }) => {
				const category = row.original;
				return (
					<div className="flex flex-col">
						<span className="font-medium">{category.name}</span>
						{category.description ? (
							<span className="text-muted-foreground line-clamp-1 text-xs">
								{category.description}
							</span>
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
			accessorKey: 'contentType',
			header: 'Content type',
			cell: ({ row }) => (
				<Badge variant="outline">{CONTENT_TYPE_LABELS[row.original.contentType]}</Badge>
			)
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => (
				<Badge variant={statusBadgeVariant[row.original.status]}>
					{CATEGORY_STATUS_LABELS[row.original.status]}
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
				const category = row.original;
				const actions: TableAction<Category>[] = [
					{
						key: 'edit',
						label: 'Edit',
						icon: RiPencilLine,
						onClick: (item) => onEdit(item)
					},
					category.status === 'active'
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
					<TableActions row={category} actions={actions} mode="fixed" maxVisible={actions.length} />
				);
			}
		}
	];
}
