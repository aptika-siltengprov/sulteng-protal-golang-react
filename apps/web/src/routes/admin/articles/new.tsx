import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { canManageArticles, resetSessionCache } from '@/features/auth';
import { ArticleFormPage } from '@/features/articles';
import { listCategoriesQueryOptions, listTagsQueryOptions } from '@/features/taxonomy';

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
					listCategoriesQueryOptions(
						{ contentType: 'article', status: 'active' },
						context.apiClient
					)
				),
				context.queryClient.ensureQueryData(
					listTagsQueryOptions({ status: 'active' }, context.apiClient)
				)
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
				void resetSessionCache(queryClient, null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/articles/new' }
				});
			}}
		/>
	);
}
