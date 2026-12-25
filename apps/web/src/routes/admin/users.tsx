import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import {
	DEFAULT_PAGE_SIZE,
	STAFF_ROLES,
	STAFF_STATUSES,
	StaffManagementPage,
	isAdministrator,
	listStaffMembersQueryOptions,
	type StaffDirectorySearch
} from '@/features/staff';
import { asOptionalEnum, asOptionalInt, asOptionalString, asPageSize } from '@/lib/search-params';

export const Route = createFileRoute('/admin/users')({
	ssr: false,
	staticData: {
		breadcrumb: 'User Management',
		title: 'User Management',
		description: 'Manage Staff Members, Roles, and password access.'
	},
	validateSearch: (search: Record<string, unknown>): StaffDirectorySearch => ({
		page: asOptionalInt(search.page),
		pageSize: asPageSize(search.pageSize),
		search: asOptionalString(search.search),
		role: asOptionalEnum(search.role, STAFF_ROLES),
		status: asOptionalEnum(search.status, STAFF_STATUSES)
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		if (!isAdministrator(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listStaffMembersQueryOptions(
					{
						page: deps.page ?? 1,
						pageSize: deps.pageSize ?? DEFAULT_PAGE_SIZE,
						search: deps.search,
						role: deps.role,
						status: deps.status
					},
					context.apiClient
				)
			);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: UsersPage
});

function UsersPage() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	return (
		<StaffManagementPage
			currentStaff={staffMember}
			client={apiClient}
			search={search}
			onSearchChange={(opts) => {
				void navigate({ search: opts.search });
			}}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/users' }
				});
			}}
		/>
	);
}
