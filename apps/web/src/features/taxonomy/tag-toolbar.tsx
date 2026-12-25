import { RiAlertFill } from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill, type FacetedOption } from '@/components/common/filters/filter-pill';
import {
	TAG_STATUS_FILTER_LABELS,
	TAG_STATUS_FILTERS,
	type TagDirectorySearch,
	type TagStatusFilterValue
} from './model';

export interface TagToolbarProps {
	search: TagDirectorySearch;
	activeFilterCount: number;
	setFilter: <K extends keyof TagDirectorySearch>(key: K, value: TagDirectorySearch[K]) => void;
	clearAllFilters: () => void;
}

const STATUS_OPTIONS: FacetedOption[] = TAG_STATUS_FILTERS.map((status) => ({
	label: TAG_STATUS_FILTER_LABELS[status],
	value: status
}));

export function TagToolbar({
	search,
	activeFilterCount,
	setFilter,
	clearAllFilters
}: TagToolbarProps) {
	return (
		<DataTableSubToolbar
			activeCount={activeFilterCount}
			onReset={clearAllFilters}
			data-testid="tag-toolbar"
		>
			<FacetedFilterPill
				label="Status"
				value={search.status}
				placeholder="All statuses"
				options={STATUS_OPTIONS}
				onSelect={(val) => setFilter('status', val as TagStatusFilterValue | undefined)}
				onRemove={() => setFilter('status', undefined)}
				icon={<RiAlertFill />}
			/>
		</DataTableSubToolbar>
	);
}
