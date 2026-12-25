import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageArticles } from '@/features/auth';
import {
	ArticleFormPage,
	listActiveArticleCategoriesQueryOptions,
	listActiveTagsQueryOptions
} from '@/features/articles';

export const Route = createFileRoute('/admin/articles/new')({
	ssr: false,
	staticData: {
		breadcrumb: 'New article',
		title: 'New article',
		description: 'Create a new draft or published article.'
	},
	loader: async ({ context }) => {
		if (!canManageArticles(context.staffMember.roles)) {
			return;
		}
		try {
			await Promise.all([
				context.queryClient.ensureQueryData(
					listActiveArticleCategoriesQueryOptions(context.apiClient)
				),
				context.queryClient.ensureQueryData(listActiveTagsQueryOptions(context.apiClient))
			]);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: NewArticleRoute
});

function NewArticleRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<ArticleFormPage
			currentStaff={staffMember}
			client={apiClient}
			onBack={() => void navigate({ to: '/admin/articles' })}
			onSaved={(saved) =>
				void navigate({
					to: '/admin/articles/$articleId',
					params: { articleId: saved.id }
				})
			}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/articles/new' }
				});
			}}
		/>
	);
}
