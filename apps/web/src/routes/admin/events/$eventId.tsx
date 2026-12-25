import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageEvents } from '@/features/auth';
import {
	EventFormPage,
	getEventQueryOptions,
	listActiveEventCategoriesQueryOptions,
	listActiveTagsQueryOptions
} from '@/features/events';

export const Route = createFileRoute('/admin/events/$eventId')({
	ssr: false,
	staticData: {
		breadcrumb: 'Edit event',
		title: 'Edit event',
		description: 'Update event details, schedule, taxonomy, and publication status.'
	},
	loader: async ({ context, params }) => {
		if (!canManageEvents(context.staffMember.roles)) {
			return undefined;
		}
		try {
			const [event] = await Promise.all([
				context.queryClient.ensureQueryData(
					getEventQueryOptions(params.eventId, context.apiClient)
				),
				context.queryClient.ensureQueryData(
					listActiveEventCategoriesQueryOptions(context.apiClient)
				),
				context.queryClient.ensureQueryData(listActiveTagsQueryOptions(context.apiClient))
			]);
			return { breadcrumbLabel: event.title, headerTitle: event.title };
		} catch {
			return undefined;
		}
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
