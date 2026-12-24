import { SystemStatus } from '@/components/system-status';
import { healthQueryOptions } from '@/lib/api/client';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { AdminSessionCard } from '@/features/auth';

export const Route = createFileRoute('/admin/')({
	ssr: false,
	staticData: { breadcrumb: 'Dashboard', title: 'Dashboard' },
	loader: async ({ context }) => {
		await context.queryClient.prefetchQuery(healthQueryOptions(context.apiClient));
		return { headerDescription: `Welcome back, ${context.staffMember.displayName}.` };
	},
	component: AdminIndexPage
});

function AdminIndexPage() {
	const { staffMember, apiClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<>
			<SystemStatus client={apiClient} />
			<section id="profile" className="grid gap-3">
				<h2 className="font-semibold">Staff profile</h2>
				<AdminSessionCard
					staffMember={staffMember}
					client={apiClient}
					onSignedOut={() => void navigate({ to: '/login' })}
				/>
			</section>
		</>
	);
}
