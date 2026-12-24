import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { AdminSessionCard, ProfilePasswordForm } from '@/features/auth';

export const Route = createFileRoute('/admin/profile')({
	ssr: false,
	staticData: {
		breadcrumb: 'Profile',
		title: 'Profile',
		description: 'Manage your staff profile and password.'
	},
	component: ProfilePage
});

function ProfilePage() {
	const { staffMember, apiClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<>
			<section className="grid gap-3">
				<h2 className="font-semibold">Staff profile</h2>
				<AdminSessionCard
					staffMember={staffMember}
					client={apiClient}
					onSignedOut={() => void navigate({ to: '/login' })}
				/>
			</section>
			<section className="grid gap-3">
				<h2 className="font-semibold">Security</h2>
				<ProfilePasswordForm
					client={apiClient}
					onSessionRevoked={() => void navigate({ to: '/login' })}
				/>
			</section>
		</>
	);
}
