import { format, isValid, parseISO } from 'date-fns';
import { z } from 'zod';
export { isAdministrator } from '@/features/auth';

export const DEFAULT_PAGE_SIZE = 10;

export const STAFF_DIRECTORY_TABS = ['users', 'deleted'] as const;
export type StaffDirectoryTab = (typeof STAFF_DIRECTORY_TABS)[number];

export const STAFF_ROLES = ['administrator', 'curator', 'editor'] as const;
export type StaffRoleValue = (typeof STAFF_ROLES)[number];

export const STAFF_STATUSES = ['active', 'disabled', 'deleted'] as const;
export type StaffStatusValue = (typeof STAFF_STATUSES)[number];

export interface StaffDirectorySearch {
	tab?: StaffDirectoryTab;
	page?: number;
	pageSize?: number;
	search?: string;
	role?: StaffRoleValue;
	status?: 'active' | 'disabled';
}

export type StaffActionKind = 'disable' | 'enable' | 'delete' | 'restore';

export const ROLE_LABELS: Record<StaffRoleValue, string> = {
	administrator: 'Administrator',
	curator: 'Curator',
	editor: 'Editor'
};

export const STATUS_LABELS: Record<StaffStatusValue, string> = {
	active: 'Active',
	disabled: 'Disabled',
	deleted: 'Deleted'
};

export function getInitials(displayName: string): string {
	const parts = displayName
		.trim()
		.split(/\s+/)
		.filter((part) => part.length > 0);
	if (parts.length === 0) {
		return '?';
	}
	if (parts.length === 1) {
		return Array.from(parts[0]!).slice(0, 2).join('').toUpperCase();
	}
	const first = Array.from(parts[0]!)[0] ?? '';
	const last = Array.from(parts[parts.length - 1]!)[0] ?? '';
	return `${first}${last}`.toUpperCase();
}

export function formatStaffDate(value: string | null | undefined, emptyLabel = 'Never'): string {
	if (!value) {
		return emptyLabel;
	}
	const parsed = parseISO(value);
	if (!isValid(parsed)) {
		return emptyLabel;
	}
	return format(parsed, 'MMM d, yyyy');
}

export const staffProfileSchema = z.object({
	displayName: z.string().trim().min(1, 'Full name is required.'),
	email: z
		.string()
		.trim()
		.min(1, 'Email is required.')
		.email('Please enter a valid email address.'),
	roles: z.array(z.enum(STAFF_ROLES)).min(1, 'Select at least one role.')
});

export type StaffProfileInput = z.infer<typeof staffProfileSchema>;

export interface StaffRowPolicyInput {
	id: string;
	status: StaffStatusValue;
	resetRequiredBeforeEnable: boolean;
}

export interface StaffRowActionAvailability {
	showRestoreOnly: boolean;
	canEdit: boolean;
	canResetPassword: boolean;
	canDisable: boolean;
	canEnable: boolean;
	canDelete: boolean;
	canRestore: boolean;
	isSelf: boolean;
	enableBlockedByReset: boolean;
}

export function getRowActionAvailability(
	staff: StaffRowPolicyInput,
	currentStaffId: string
): StaffRowActionAvailability {
	const isSelf = staff.id === currentStaffId;
	if (staff.status === 'deleted') {
		return {
			showRestoreOnly: true,
			canEdit: false,
			canResetPassword: false,
			canDisable: false,
			canEnable: false,
			canDelete: false,
			canRestore: true,
			isSelf,
			enableBlockedByReset: false
		};
	}

	const isDisabled = staff.status === 'disabled';
	const enableBlockedByReset = isDisabled && staff.resetRequiredBeforeEnable;

	return {
		showRestoreOnly: false,
		canEdit: true,
		canResetPassword: !isSelf,
		canDisable: staff.status === 'active' && !isSelf,
		canEnable: isDisabled && !enableBlockedByReset,
		canDelete: !isSelf,
		canRestore: false,
		isSelf,
		enableBlockedByReset
	};
}
