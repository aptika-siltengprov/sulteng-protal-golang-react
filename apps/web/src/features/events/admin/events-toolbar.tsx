import {
	RiArchiveLine,
	RiCalendarEventLine,
	RiGlobalLine,
	RiPriceTag3Line
} from '@remixicon/react';
import { DataTableSubToolbar } from '@/components/common/data-table-sub-toolbar';
import { FacetedFilterPill } from '@/components/common/filters/filter-pill';
import {
	EVENT_ATTENDANCE_MODE_LABELS,
	EVENT_ATTENDANCE_MODES,
	EVENT_STATUS_LABELS,
	EVENT_STATUSES,
	type EventAttendanceModeValue,
	type EventStatusValue
} from '../model';

export interface EventsToolbarProps {
	status?: EventStatusValue;
	categoryId?: string;
	attendanceMode?: EventAttendanceModeValue;
	archived?: boolean;
	categories: Array<{ id: string; name: string }>;
	onStatusChange: (status: EventStatusValue | undefined) => void;
	onCategoryChange: (categoryId: string | undefined) => void;
	onAttendanceModeChange: (mode: EventAttendanceModeValue | undefined) => void;
	onArchivedChange: (archived: boolean) => void;
	onReset: () => void;
}

export function EventsToolbar({
	status,
	categoryId,
	attendanceMode,
	archived = false,
	categories,
	onStatusChange,
	onCategoryChange,
	onAttendanceModeChange,
	onArchivedChange,
	onReset
}: EventsToolbarProps) {
	const activeCount =
		(status ? 1 : 0) + (categoryId ? 1 : 0) + (attendanceMode ? 1 : 0) + (archived ? 1 : 0);

	return (
		<DataTableSubToolbar activeCount={activeCount} onReset={onReset} data-testid="events-toolbar">
			<FacetedFilterPill
				label="Status"
				placeholder="All statuses"
				options={EVENT_STATUSES.map((value) => ({ value, label: EVENT_STATUS_LABELS[value] }))}
				value={status}
				onSelect={(val) => onStatusChange(val as EventStatusValue | undefined)}
				onRemove={() => onStatusChange(undefined)}
				icon={<RiCalendarEventLine />}
			/>
			<FacetedFilterPill
				label="Mode"
				placeholder="All modes"
				options={EVENT_ATTENDANCE_MODES.map((value) => ({
					value,
					label: EVENT_ATTENDANCE_MODE_LABELS[value]
				}))}
				value={attendanceMode}
				onSelect={(val) => onAttendanceModeChange(val as EventAttendanceModeValue | undefined)}
				onRemove={() => onAttendanceModeChange(undefined)}
				icon={<RiGlobalLine />}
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
