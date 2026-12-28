import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { canManageEvents, resetSessionCache } from '@/features/auth';
import { EventFormPage } from '@/features/events';
import { listCategoriesQueryOptions, listTagsQueryOptions } from '@/features/taxonomy';

export const Route = createFileRoute('/admin/events/new')({
	ssr: false,
	staticData: {
		breadcrumb: 'New event',
		title: 'New event',
		description: 'Create a new draft, published, or cancelled agency event.'
	},
	loader: async ({ context }) => {
		if (!canManageEvents(context.staffMember.roles)) {
			return;
		}
		try {
			await Promise.all([
				context.queryClient.ensureQueryData(
					listCategoriesQueryOptions({ contentType: 'event', status: 'active' }, context.apiClient)
				),
				context.queryClient.ensureQueryData(
					listTagsQueryOptions({ status: 'active' }, context.apiClient)
				)
			]);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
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
				void resetSessionCache(queryClient, null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/events/new' }
				});
			}}
		/>
	);
}
