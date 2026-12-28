import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { canManageEvents, resetSessionCache } from '@/features/auth';
import { EventFormPage, getEventQueryOptions } from '@/features/events';
import { listCategoriesQueryOptions, listTagsQueryOptions } from '@/features/taxonomy';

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
					listCategoriesQueryOptions({ contentType: 'event', status: 'active' }, context.apiClient)
				),
				context.queryClient.ensureQueryData(
					listTagsQueryOptions({ status: 'active' }, context.apiClient)
				)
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
				void resetSessionCache(queryClient, null);
				void navigate({
					to: '/login',
					search: { redirect: `/admin/events/${eventId}` }
				});
			}}
		/>
	);
}
