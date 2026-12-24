import { SystemStatus } from '@/components/system-status';
import { healthQueryOptions } from '@/lib/api/client';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { AdminSessionCard } from '@/features/auth';

export const Route = createFileRoute('/admin/')({
	ssr: false,
	loader: ({ context }) => context.queryClient.prefetchQuery(healthQueryOptions(context.apiClient)),
	component: AdminIndexPage
});

function AdminIndexPage() {
	const { staffMember, apiClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
			<div className="flex flex-col gap-1">
				<h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
				<p className="text-muted-foreground text-xs">Welcome back, {staffMember.displayName}.</p>
			</div>
			<SystemStatus client={apiClient} />
			<section id="profile" className="grid gap-3">
				<h2 className="font-semibold">Staff profile</h2>
				<AdminSessionCard
					staffMember={staffMember}
					client={apiClient}
					onSignedOut={() => void navigate({ to: '/login' })}
				/>
			</section>
		</div>
	);
}
