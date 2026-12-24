import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import {
	DEFAULT_PAGE_SIZE,
	StaffManagementPage,
	isAdministrator,
	listStaffMembersQueryOptions
} from '@/features/staff';

export const Route = createFileRoute('/admin/users')({
	ssr: false,
	staticData: {
		breadcrumb: 'User Management',
		title: 'User Management',
		description: 'Manage Staff Members, Roles, and password access.'
	},
	loader: async ({ context }) => {
		if (!isAdministrator(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listStaffMembersQueryOptions({ page: 1, pageSize: DEFAULT_PAGE_SIZE }, context.apiClient)
			);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: UsersPage
});

function UsersPage() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<StaffManagementPage
			currentStaff={staffMember}
			client={apiClient}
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
