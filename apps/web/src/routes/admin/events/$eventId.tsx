import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import { EventFormPage } from '@/features/events';

export const Route = createFileRoute('/admin/events/$eventId')({
	ssr: false,
	staticData: {
		breadcrumb: 'Edit event',
		title: 'Edit event',
		description: 'Update event details, schedule, taxonomy, and publication status.'
	},
	component: EditEventRoute
});

function EditEventRoute() {
	const { eventId } = Route.useParams();
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<EventFormPage
			currentStaff={staffMember}
			eventId={eventId}
			client={apiClient}
			onBack={() => void navigate({ to: '/admin/events' })}
			onSaved={() => void navigate({ to: '/admin/events' })}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: `/admin/events/${eventId}` }
				});
			}}
		/>
	);
}
