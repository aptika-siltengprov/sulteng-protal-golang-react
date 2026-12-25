import { RiAlertFill, RiFileList2Line } from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill, type FacetedOption } from '@/components/common/filters/filter-pill';
import {
	CATEGORY_STATUS_FILTER_LABELS,
	CONTENT_TYPE_LABELS,
	CONTENT_TYPES,
	type CategoryDirectorySearch,
	type CategoryStatusFilterValue,
	type ContentTypeValue
} from './model';

export interface CategoryToolbarProps {
	search: CategoryDirectorySearch;
	activeFilterCount: number;
	setFilter: <K extends keyof CategoryDirectorySearch>(
		key: K,
		value: CategoryDirectorySearch[K]
	) => void;
	clearAllFilters: () => void;
}

const CONTENT_TYPE_OPTIONS: FacetedOption[] = CONTENT_TYPES.map((contentType) => ({
	label: CONTENT_TYPE_LABELS[contentType],
	value: contentType
}));

const STATUS_OPTIONS: FacetedOption[] = (['active', 'archived'] as const).map((status) => ({
	label: CATEGORY_STATUS_FILTER_LABELS[status],
	value: status
}));

export function CategoryToolbar({
	search,
	activeFilterCount,
	setFilter,
	clearAllFilters
}: CategoryToolbarProps) {
	const activeStatus = search.status && search.status !== 'all' ? search.status : undefined;
	return (
		<DataTableSubToolbar
			activeCount={activeFilterCount}
			onReset={clearAllFilters}
			data-testid="category-toolbar"
		>
			<FacetedFilterPill
				label="Content type"
				value={search.contentType}
				placeholder="All types"
				options={CONTENT_TYPE_OPTIONS}
				onSelect={(val) => setFilter('contentType', val as ContentTypeValue | undefined)}
				onRemove={() => setFilter('contentType', undefined)}
				icon={<RiFileList2Line />}
			/>
			<FacetedFilterPill
				label="Status"
				value={activeStatus}
				placeholder="All statuses"
				options={STATUS_OPTIONS}
				onSelect={(val) => setFilter('status', val as CategoryStatusFilterValue | undefined)}
				onRemove={() => setFilter('status', undefined)}
				icon={<RiAlertFill />}
			/>
		</DataTableSubToolbar>
	);
}
