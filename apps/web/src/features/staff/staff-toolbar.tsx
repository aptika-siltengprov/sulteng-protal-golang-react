import { RiAlertFill, RiUser6Fill } from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill, type FacetedOption } from '@/components/common/filters/filter-pill';
import {
	ROLE_LABELS,
	STAFF_ROLES,
	type StaffDirectorySearch,
	type StaffDirectoryTab
} from './model';
import type { StaffRole } from './queries';

export interface StaffToolbarProps {
	tab: StaffDirectoryTab;
	search: StaffDirectorySearch;
	activeFilterCount: number;
	setFilter: <K extends keyof StaffDirectorySearch>(key: K, value: StaffDirectorySearch[K]) => void;
	clearAllFilters: () => void;
}

const ROLE_OPTIONS: FacetedOption[] = STAFF_ROLES.map((role) => ({
	label: ROLE_LABELS[role],
	value: role
}));

const STATUS_OPTIONS: FacetedOption[] = [
	{ label: 'Active', value: 'active' },
	{ label: 'Disabled', value: 'disabled' }
];

export function StaffToolbar({
	tab,
	search,
	activeFilterCount,
	setFilter,
	clearAllFilters
}: StaffToolbarProps) {
	return (
		<DataTableSubToolbar
			activeCount={activeFilterCount}
			onReset={clearAllFilters}
			data-testid="staff-toolbar"
		>
			<FacetedFilterPill
				label="Role"
				value={search.role}
				placeholder="All roles"
				options={ROLE_OPTIONS}
				onSelect={(val) => setFilter('role', val as StaffRole | undefined)}
				onRemove={() => setFilter('role', undefined)}
				icon={<RiUser6Fill />}
			/>
			{tab === 'users' ? (
				<FacetedFilterPill
					label="Status"
					value={search.status}
					placeholder="All statuses"
					options={STATUS_OPTIONS}
					onSelect={(val) => setFilter('status', val as 'active' | 'disabled' | undefined)}
					onRemove={() => setFilter('status', undefined)}
					icon={<RiAlertFill />}
				/>
			) : null}
		</DataTableSubToolbar>
	);
}
