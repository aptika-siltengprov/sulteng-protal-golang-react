import {
	RiAddLine,
	RiArrowLeftSLine,
	RiArrowRightSLine,
	RiErrorWarningLine,
	RiMore2Line,
	RiSearchLine
} from '@remixicon/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { StaffMember } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { ConfirmStaffActionDialog } from './confirm-staff-action-dialog';
import {
	DEFAULT_PAGE_SIZE,
	ROLE_LABELS,
	STAFF_ROLES,
	STATUS_LABELS,
	formatStaffDate,
	getInitials,
	getRowActionAvailability,
	isAdministrator as hasAdministratorRole,
	type StaffActionKind
} from './model';
import {
	StaffApiError,
	listStaffMembersQueryOptions,
	staffKeys,
	type ListStaffMembersParams,
	type StaffMemberDetail,
	type StaffRole,
	type StaffStatus
} from './queries';
import { ResetPasswordDialog } from './reset-password-dialog';
import { StaffFormDialog } from './staff-form-dialog';

type DirectoryTab = 'users' | 'deleted';
type RoleFilter = 'all' | StaffRole;
type StatusFilter = 'all' | 'active' | 'disabled';

export interface StaffManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

const statusBadgeVariant: Record<StaffStatus, 'default' | 'secondary' | 'destructive'> = {
	active: 'default',
	disabled: 'secondary',
	deleted: 'destructive'
};

const ROLE_FILTER_LABELS: Record<RoleFilter, string> = {
	all: 'All roles',
	administrator: 'Administrator',
	curator: 'Curator',
	editor: 'Editor'
};

const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
	all: 'All statuses',
	active: 'Active',
	disabled: 'Disabled'
};

export function StaffManagementPage({
	currentStaff,
	client = defaultApiClient,
	onSessionExpired
}: StaffManagementPageProps) {
	const queryClient = useQueryClient();
	const [tab, setTab] = useState<DirectoryTab>('users');
	const [search, setSearch] = useState('');
	const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
	const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
	const [page, setPage] = useState(1);

	const [createOpen, setCreateOpen] = useState(false);
	const [editTarget, setEditTarget] = useState<StaffMemberDetail | null>(null);
	const [resetTarget, setResetTarget] = useState<StaffMemberDetail | null>(null);
	const [confirmAction, setConfirmAction] = useState<{
		kind: StaffActionKind;
		staff: StaffMemberDetail;
	} | null>(null);

	const isAdministrator = hasAdministratorRole(currentStaff.roles);

	const effectiveStatus: StaffStatus | undefined =
		tab === 'deleted' ? 'deleted' : statusFilter === 'all' ? undefined : statusFilter;

	const params: ListStaffMembersParams = {
		search: search.trim() || undefined,
		role: roleFilter === 'all' ? undefined : roleFilter,
		status: effectiveStatus,
		page,
		pageSize: DEFAULT_PAGE_SIZE
	};

	const baseOptions = listStaffMembersQueryOptions(params, client);
	const staffQuery = useQuery({
		...baseOptions,
		enabled: isAdministrator,
		queryFn: async (ctx) => {
			try {
				return await baseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof StaffApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	if (!isAdministrator) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					An administrator Role is required to view or manage Staff Members.
				</AlertDescription>
			</Alert>
		);
	}

	const data = staffQuery.data;
	const items = data?.items ?? [];
	const totalItems = data?.totalItems ?? 0;
	const totalPages = Math.max(data?.totalPages ?? 1, 1);
	const error = staffQuery.error instanceof StaffApiError ? staffQuery.error : null;
	const hasActiveFilters =
		search.trim().length > 0 || roleFilter !== 'all' || (tab === 'users' && statusFilter !== 'all');

	function refreshDirectory() {
		void (async () => {
			await queryClient.invalidateQueries({ queryKey: staffKeys.all });
			if (page <= 1) {
				return;
			}
			try {
				const latest = await queryClient.fetchQuery(listStaffMembersQueryOptions(params, client));
				const maxPage = Math.max(latest.totalPages, 1);
				if (page > maxPage) {
					setPage(maxPage);
				}
			} catch {
				// Error state is handled by the active directory query.
			}
		})();
	}

	return (
		<>
			<HeaderActions>
				<Button type="button" onClick={() => setCreateOpen(true)}>
					<RiAddLine data-icon="inline-start" />
					Add staff member
				</Button>
			</HeaderActions>

			<section className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<Tabs
						value={tab}
						onValueChange={(value) => {
							setTab(value as DirectoryTab);
							setPage(1);
						}}
					>
						<TabsList>
							<TabsTrigger value="users">Users</TabsTrigger>
							<TabsTrigger value="deleted">Deleted</TabsTrigger>
						</TabsList>
					</Tabs>

					<div className="flex flex-wrap items-center gap-2">
						<div className="relative w-64">
							<RiSearchLine
								className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
								aria-hidden="true"
							/>
							<Input
								aria-label="Search staff members"
								placeholder="Search by name or email"
								value={search}
								onChange={(event) => {
									setSearch(event.target.value);
									setPage(1);
								}}
								className="pl-8"
							/>
						</div>

						<Select
							value={roleFilter}
							onValueChange={(value) => {
								setRoleFilter((value as RoleFilter) ?? 'all');
								setPage(1);
							}}
						>
							<SelectTrigger aria-label="Filter by role" className="w-36">
								<SelectValue>{ROLE_FILTER_LABELS[roleFilter]}</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									<SelectItem value="all">All roles</SelectItem>
									{STAFF_ROLES.map((role) => (
										<SelectItem key={role} value={role}>
											{ROLE_LABELS[role]}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>

						{tab === 'users' ? (
							<Select
								value={statusFilter}
								onValueChange={(value) => {
									setStatusFilter((value as StatusFilter) ?? 'all');
									setPage(1);
								}}
							>
								<SelectTrigger aria-label="Filter by status" className="w-36">
									<SelectValue>{STATUS_FILTER_LABELS[statusFilter]}</SelectValue>
								</SelectTrigger>
								<SelectContent>
									<SelectGroup>
										<SelectItem value="all">All statuses</SelectItem>
										<SelectItem value="active">Active</SelectItem>
										<SelectItem value="disabled">Disabled</SelectItem>
									</SelectGroup>
								</SelectContent>
							</Select>
						) : null}
					</div>
				</div>

				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>
							{error.status === 403 ? 'Access denied' : 'Unable to load staff members'}
						</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>{error.message}</span>
							{error.status !== 403 && error.status !== 401 ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => void staffQuery.refetch()}
								>
									Retry
								</Button>
							) : null}
						</AlertDescription>
					</Alert>
				) : null}

				{staffQuery.isPending ? (
					<div className="border" aria-busy="true" aria-label="Loading staff members">
						<div className="flex flex-col gap-3 p-4">
							{Array.from({ length: 5 }).map((_, index) => (
								<div key={index} className="flex items-center gap-3">
									<Skeleton className="size-8 rounded-full" />
									<Skeleton className="h-4 w-48" />
									<Skeleton className="h-4 w-24" />
									<Skeleton className="ml-auto h-4 w-20" />
								</div>
							))}
						</div>
					</div>
				) : null}

				{!staffQuery.isPending && !error ? (
					<div className="border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>User</TableHead>
									<TableHead>Roles</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Last login</TableHead>
									<TableHead>Created</TableHead>
									<TableHead className="w-12 text-right">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{items.length === 0 ? (
									<TableRow>
										<TableCell colSpan={6} className="text-muted-foreground h-28 text-center">
											{hasActiveFilters
												? 'No Staff Members match the current search and filters.'
												: tab === 'deleted'
													? 'No deleted Staff Members.'
													: 'No Staff Members found.'}
										</TableCell>
									</TableRow>
								) : (
									items.map((member) => {
										const actions = getRowActionAvailability(member, currentStaff.id);
										return (
											<TableRow key={member.id}>
												<TableCell>
													<div className="flex items-center gap-2.5">
														<Avatar>
															<AvatarFallback>{getInitials(member.displayName)}</AvatarFallback>
														</Avatar>
														<div className="flex flex-col">
															<span className="font-medium">{member.displayName}</span>
															<span className="text-muted-foreground text-xs">{member.email}</span>
														</div>
													</div>
												</TableCell>
												<TableCell>
													<div className="flex flex-wrap gap-1">
														{member.roles.map((role) => (
															<Badge key={role} variant="outline">
																{ROLE_LABELS[role]}
															</Badge>
														))}
													</div>
												</TableCell>
												<TableCell>
													<div className="flex flex-col items-start gap-1">
														<Badge variant={statusBadgeVariant[member.status]}>
															{STATUS_LABELS[member.status]}
														</Badge>
														{member.status === 'disabled' && member.resetRequiredBeforeEnable ? (
															<span className="text-muted-foreground text-xs">
																Password reset required
															</span>
														) : null}
													</div>
												</TableCell>
												<TableCell className="text-muted-foreground">
													{formatStaffDate(member.lastLoginAt, 'Never')}
												</TableCell>
												<TableCell className="text-muted-foreground">
													{formatStaffDate(member.createdAt, '—')}
												</TableCell>
												<TableCell className="text-right">
													<DropdownMenu>
														<DropdownMenuTrigger
															render={
																<Button
																	type="button"
																	variant="ghost"
																	size="icon-sm"
																	aria-label={`Actions for ${member.displayName}`}
																/>
															}
														>
															<RiMore2Line />
														</DropdownMenuTrigger>
														<DropdownMenuContent align="end">
															<DropdownMenuGroup>
																{actions.showRestoreOnly ? (
																	<DropdownMenuItem
																		onClick={() =>
																			setConfirmAction({ kind: 'restore', staff: member })
																		}
																	>
																		Restore
																	</DropdownMenuItem>
																) : (
																	<>
																		<DropdownMenuItem onClick={() => setEditTarget(member)}>
																			Edit
																		</DropdownMenuItem>
																		<DropdownMenuItem
																			disabled={!actions.canResetPassword}
																			onClick={() => setResetTarget(member)}
																		>
																			Reset password
																		</DropdownMenuItem>
																		{member.status === 'active' ? (
																			<DropdownMenuItem
																				disabled={!actions.canDisable}
																				onClick={() =>
																					setConfirmAction({ kind: 'disable', staff: member })
																				}
																			>
																				Disable
																			</DropdownMenuItem>
																		) : (
																			<DropdownMenuItem
																				disabled={!actions.canEnable}
																				onClick={() =>
																					setConfirmAction({ kind: 'enable', staff: member })
																				}
																			>
																				Enable
																			</DropdownMenuItem>
																		)}
																		<DropdownMenuSeparator />
																		<DropdownMenuItem
																			variant="destructive"
																			disabled={!actions.canDelete}
																			onClick={() =>
																				setConfirmAction({ kind: 'delete', staff: member })
																			}
																		>
																			Delete
																		</DropdownMenuItem>
																	</>
																)}
															</DropdownMenuGroup>
														</DropdownMenuContent>
													</DropdownMenu>
												</TableCell>
											</TableRow>
										);
									})
								)}
							</TableBody>
						</Table>
					</div>
				) : null}

				{!staffQuery.isPending && !error && totalItems > 0 ? (
					<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
						<span className="text-muted-foreground">
							{totalItems} {totalItems === 1 ? 'Staff Member' : 'Staff Members'}
						</span>
						<div className="flex items-center gap-2">
							<span className="text-muted-foreground">
								Page {data?.page ?? page} of {totalPages}
							</span>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page <= 1}
								onClick={() => setPage((current) => Math.max(1, current - 1))}
							>
								<RiArrowLeftSLine data-icon="inline-start" />
								Previous
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page >= totalPages}
								onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
							>
								Next
								<RiArrowRightSLine data-icon="inline-end" />
							</Button>
						</div>
					</div>
				) : null}
			</section>

			{createOpen ? (
				<StaffFormDialog
					key="create"
					mode="create"
					currentStaffId={currentStaff.id}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setCreateOpen(false);
						}
					}}
					onSaved={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{editTarget ? (
				<StaffFormDialog
					key={`edit-${editTarget.id}`}
					mode="edit"
					staff={editTarget}
					currentStaffId={currentStaff.id}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setEditTarget(null);
						}
					}}
					onSaved={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{resetTarget ? (
				<ResetPasswordDialog
					key={`reset-${resetTarget.id}`}
					staff={resetTarget}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setResetTarget(null);
						}
					}}
					onReset={refreshDirectory}
					onSessionExpired={onSessionExpired}
				/>
			) : null}

			{confirmAction ? (
				<ConfirmStaffActionDialog
					key={`${confirmAction.kind}-${confirmAction.staff.id}`}
					kind={confirmAction.kind}
					staff={confirmAction.staff}
					client={client}
					onOpenChange={(open) => {
						if (!open) {
							setConfirmAction(null);
						}
					}}
					onCompleted={() => {
						refreshDirectory();
					}}
					onSessionExpired={onSessionExpired}
				/>
			) : null}
		</>
	);
}
