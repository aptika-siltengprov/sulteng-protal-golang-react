import { RiAlertFill } from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill, type FacetedOption } from '@/components/common/filters/filter-pill';
import {
	TAG_STATUS_FILTER_LABELS,
	type TagDirectorySearch,
	type TagStatusFilterValue
} from './model';

export interface TagToolbarProps {
	search: TagDirectorySearch;
	activeFilterCount: number;
	setFilter: <K extends keyof TagDirectorySearch>(key: K, value: TagDirectorySearch[K]) => void;
	clearAllFilters: () => void;
}

const STATUS_OPTIONS: FacetedOption[] = (['active', 'archived'] as const).map((status) => ({
	label: TAG_STATUS_FILTER_LABELS[status],
	value: status
}));

export function TagToolbar({
	search,
	activeFilterCount,
	setFilter,
	clearAllFilters
}: TagToolbarProps) {
	const activeStatus = search.status && search.status !== 'all' ? search.status : undefined;
	return (
		<DataTableSubToolbar
			activeCount={activeFilterCount}
			onReset={clearAllFilters}
			data-testid="tag-toolbar"
		>
			<FacetedFilterPill
				label="Status"
				value={activeStatus}
				placeholder="All statuses"
				options={STATUS_OPTIONS}
				onSelect={(val) => setFilter('status', val as TagStatusFilterValue | undefined)}
				onRemove={() => setFilter('status', undefined)}
				icon={<RiAlertFill />}
			/>
		</DataTableSubToolbar>
	);
}
