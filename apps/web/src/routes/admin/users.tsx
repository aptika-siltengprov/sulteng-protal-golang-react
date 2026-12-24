import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import { StaffManagementPage } from '@/features/staff';

export const Route = createFileRoute('/admin/users')({
	ssr: false,
	staticData: {
		breadcrumb: 'User Management',
		title: 'User Management',
		description: 'Manage Staff Members, Roles, and password access.'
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
