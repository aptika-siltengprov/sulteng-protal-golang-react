import { RiArchiveLine, RiArticleLine, RiPriceTag3Line } from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill } from '@/components/common/filters/filter-pill';
import { ARTICLE_STATUSES, ARTICLE_STATUS_LABELS, type ArticleStatusValue } from '../model';

export interface ArticlesToolbarProps {
	status?: ArticleStatusValue;
	categoryId?: string;
	archived?: boolean;
	categories: Array<{ id: string; name: string }>;
	onStatusChange: (status: ArticleStatusValue | undefined) => void;
	onCategoryChange: (categoryId: string | undefined) => void;
	onArchivedChange: (archived: boolean) => void;
	onReset: () => void;
}

export function ArticlesToolbar({
	status,
	categoryId,
	archived = false,
	categories,
	onStatusChange,
	onCategoryChange,
	onArchivedChange,
	onReset
}: ArticlesToolbarProps) {
	const activeCount = (status ? 1 : 0) + (categoryId ? 1 : 0) + (archived ? 1 : 0);

	return (
		<DataTableSubToolbar activeCount={activeCount} onReset={onReset} data-testid="articles-toolbar">
			<FacetedFilterPill
				label="Status"
				placeholder="All statuses"
				options={ARTICLE_STATUSES.map((value) => ({ value, label: ARTICLE_STATUS_LABELS[value] }))}
				value={status}
				onSelect={(val) => onStatusChange(val as ArticleStatusValue | undefined)}
				onRemove={() => onStatusChange(undefined)}
				icon={<RiArticleLine />}
			/>
			{categories.length > 0 ? (
				<FacetedFilterPill
					label="Category"
					placeholder="All categories"
					options={categories.map((cat) => ({ value: cat.id, label: cat.name }))}
					value={categoryId}
					onSelect={(val) => onCategoryChange(val)}
					onRemove={() => onCategoryChange(undefined)}
					icon={<RiPriceTag3Line />}
				/>
			) : null}
			<FacetedFilterPill
				label="View"
				placeholder="Active"
				options={[
					{ value: 'active', label: 'Active' },
					{ value: 'archived', label: 'Archived' }
				]}
				value={archived ? 'archived' : undefined}
				onSelect={(val) => onArchivedChange(val === 'archived')}
				onRemove={() => onArchivedChange(false)}
				icon={<RiArchiveLine />}
			/>
		</DataTableSubToolbar>
	);
}
