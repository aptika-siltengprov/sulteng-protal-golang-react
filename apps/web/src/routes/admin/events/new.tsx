import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys } from '@/features/auth';
import { EventFormPage } from '@/features/events';

export const Route = createFileRoute('/admin/events/new')({
	ssr: false,
	staticData: {
		breadcrumb: 'New event',
		title: 'New event',
		description: 'Create a new draft, published, or cancelled agency event.'
	},
	component: NewEventRoute
});

function NewEventRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<EventFormPage
			currentStaff={staffMember}
			client={apiClient}
			onBack={() => void navigate({ to: '/admin/events' })}
			onSaved={(saved) =>
				void navigate({
					to: '/admin/events/$eventId',
					params: { eventId: saved.id }
				})
			}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/events/new' }
				});
			}}
		/>
	);
}
