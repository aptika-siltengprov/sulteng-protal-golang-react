import {
	RiArchiveLine,
	RiDraftLine,
	RiEditLine,
	RiGlobalLine,
	RiRestartLine
} from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Badge } from '@/components/ui/badge';
import { ARTICLE_STATUS_LABELS } from './model';
import type { PortalArticle } from './queries';

export interface ArticleColumnHandlers {
	onEdit: (article: PortalArticle) => void;
	onPublish: (article: PortalArticle) => void;
	onSetDraft: (article: PortalArticle) => void;
	onArchive: (article: PortalArticle) => void;
	onRestore: (article: PortalArticle) => void;
}

function formatTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}

export function getArticleColumns(handlers: ArticleColumnHandlers): ColumnDef<PortalArticle>[] {
	return [
		{
			accessorKey: 'title',
			header: 'Title',
			meta: { searchable: true },
			cell: ({ row }) => {
				const article = row.original;
				return (
					<div className="min-w-0">
						<div className="truncate font-medium">{article.title}</div>
						<div className="text-muted-foreground truncate text-xs">{article.slug}</div>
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
			id: 'tags',
			header: 'Tags',
			cell: ({ row }) => {
				const tags = row.original.tags;
				if (tags.length === 0) return <span className="text-muted-foreground text-xs">—</span>;
				return (
					<div className="flex flex-wrap gap-1">
						{tags.map((tag) => (
							<Badge key={tag.id} variant={tag.status === 'archived' ? 'outline' : 'secondary'}>
								{tag.name}
								{tag.status === 'archived' ? ' (Archived)' : ''}
							</Badge>
						))}
					</div>
				);
			}
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => {
				const article = row.original;
				return (
					<div className="flex items-center gap-1.5">
						<Badge variant={article.status === 'published' ? 'default' : 'secondary'}>
							{ARTICLE_STATUS_LABELS[article.status]}
						</Badge>
						{article.archivedAt ? <Badge variant="outline">Archived</Badge> : null}
					</div>
				);
			}
		},
		{
			accessorKey: 'updatedAt',
			header: 'Updated',
			cell: ({ row }) => (
				<div className="whitespace-nowrap">
					<div className="text-sm">{formatTimestamp(row.original.updatedAt)}</div>
					{row.original.publishedAt ? (
						<div className="text-muted-foreground text-xs">
							Published {formatTimestamp(row.original.publishedAt)}
						</div>
					) : null}
				</div>
			)
		},
		{
			id: 'actions',
			meta: { actions: true, actionsMode: 'fixed' },
			cell: ({ row }) => {
				const article = row.original;
				const actions: TableAction<PortalArticle>[] = [
					{
						key: 'edit',
						label: 'Edit',
						icon: RiEditLine,
						onClick: (item) => handlers.onEdit(item)
					}
				];
				if (!article.archivedAt) {
					if (article.status !== 'published') {
						actions.push({
							key: 'publish',
							label: 'Publish',
							icon: RiGlobalLine,
							onClick: (item) => handlers.onPublish(item)
						});
					} else {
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
					<TableActions row={article} mode="fixed" actions={actions} maxVisible={actions.length} />
				);
			}
		}
	];
}
