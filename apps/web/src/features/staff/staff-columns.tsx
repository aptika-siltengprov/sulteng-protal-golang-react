import {
	RiDeleteBinLine,
	RiKeyLine,
	RiPencilLine,
	RiRestartLine,
	RiUserAddLine,
	RiUserUnfollowLine
} from '@remixicon/react';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActions, type TableAction } from '@/components/common/table-actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
	ROLE_LABELS,
	STATUS_LABELS,
	formatStaffDate,
	getInitials,
	getRowActionAvailability,
	type StaffActionKind
} from './model';
import type { StaffMemberDetail, StaffStatus } from './queries';

const statusBadgeVariant: Record<StaffStatus, 'default' | 'secondary' | 'destructive'> = {
	active: 'default',
	disabled: 'secondary',
	deleted: 'destructive'
};

export interface GetStaffColumnsOptions {
	currentStaffId: string;
	onEdit: (staff: StaffMemberDetail) => void;
	onResetPassword: (staff: StaffMemberDetail) => void;
	onConfirmAction: (kind: StaffActionKind, staff: StaffMemberDetail) => void;
}

export function getStaffColumns({
	currentStaffId,
	onEdit,
	onResetPassword,
	onConfirmAction
}: GetStaffColumnsOptions): ColumnDef<StaffMemberDetail>[] {
	return [
		{
			accessorKey: 'displayName',
			header: 'User',
			meta: { searchable: true },
			cell: ({ row }) => {
				const member = row.original;
				return (
					<div className="flex items-center gap-2.5">
						<Avatar>
							<AvatarFallback>{getInitials(member.displayName)}</AvatarFallback>
						</Avatar>
						<div className="flex flex-col">
							<span className="font-medium">{member.displayName}</span>
							<span className="text-muted-foreground text-xs">{member.email}</span>
						</div>
					</div>
				);
			}
		},
		{
			accessorKey: 'roles',
			header: 'Roles',
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex flex-wrap gap-1">
					{row.original.roles.map((role) => (
						<Badge key={role} variant="outline">
							{ROLE_LABELS[role]}
						</Badge>
					))}
				</div>
			)
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => {
				const member = row.original;
				return (
					<div className="flex flex-col items-start gap-1">
						<Badge variant={statusBadgeVariant[member.status]}>
							{STATUS_LABELS[member.status]}
						</Badge>
						{member.status === 'disabled' && member.resetRequiredBeforeEnable ? (
							<span className="text-muted-foreground text-xs">Password reset required</span>
						) : null}
					</div>
				);
			}
		},
		{
			accessorKey: 'lastLoginAt',
			header: 'Last login',
			cell: ({ row }) => (
				<span className="text-muted-foreground">
					{formatStaffDate(row.original.lastLoginAt, 'Never')}
				</span>
			)
		},
		{
			accessorKey: 'createdAt',
			header: 'Created',
			cell: ({ row }) => (
				<span className="text-muted-foreground">
					{formatStaffDate(row.original.createdAt, '—')}
				</span>
			)
		},
		{
			id: 'actions',
			meta: { actions: true, actionsMode: 'fixed' },
			cell: ({ row }) => {
				const member = row.original;
				const availability = getRowActionAvailability(member, currentStaffId);
				const actions: TableAction<StaffMemberDetail>[] = availability.showRestoreOnly
					? [
							{
								key: 'restore',
								label: 'Restore',
								icon: RiRestartLine,
								onClick: (staff) => onConfirmAction('restore', staff)
							}
						]
					: [
							{
								key: 'edit',
								label: 'Edit',
								icon: RiPencilLine,
								onClick: (staff) => onEdit(staff)
							},
							{
								key: 'reset-password',
								label: 'Reset password',
								icon: RiKeyLine,
								disabled: !availability.canResetPassword,
								onClick: (staff) => onResetPassword(staff)
							},
							member.status === 'active'
								? {
										key: 'disable',
										label: 'Disable',
										icon: RiUserUnfollowLine,
										variant: 'danger',
										disabled: !availability.canDisable,
										onClick: (staff) => onConfirmAction('disable', staff)
									}
								: {
										key: 'enable',
										label: 'Enable',
										icon: RiUserAddLine,
										disabled: !availability.canEnable,
										onClick: (staff) => onConfirmAction('enable', staff)
									},
							{
								key: 'delete',
								label: 'Delete',
								icon: RiDeleteBinLine,
								variant: 'danger',
								disabled: !availability.canDelete,
								onClick: (staff) => onConfirmAction('delete', staff)
							}
						];

				return (
					<TableActions row={member} actions={actions} mode="fixed" maxVisible={actions.length} />
				);
			}
		}
	];
}
