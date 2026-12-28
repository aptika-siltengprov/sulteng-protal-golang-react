import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { canManageArticles, resetSessionCache } from '@/features/auth';
import { ArticleFormPage, getArticleQueryOptions } from '@/features/articles';
import { listCategoriesQueryOptions, listTagsQueryOptions } from '@/features/taxonomy';

export const Route = createFileRoute('/admin/articles/$articleId')({
	ssr: false,
	staticData: {
		breadcrumb: 'Edit article',
		title: 'Edit article',
		description: 'Update article content, taxonomy, and publication status.'
	},
	loader: async ({ context, params }) => {
		if (!canManageArticles(context.staffMember.roles)) {
			return undefined;
		}
		try {
			const [article] = await Promise.all([
				context.queryClient.ensureQueryData(
					getArticleQueryOptions(params.articleId, context.apiClient)
				),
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
			return { breadcrumbLabel: article.title, headerTitle: article.title };
		} catch {
			return undefined;
		}
	},
	component: EditArticleRoute
});

function EditArticleRoute() {
	const { articleId } = Route.useParams();
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<ArticleFormPage
			currentStaff={staffMember}
			articleId={articleId}
			client={apiClient}
			onBack={() => void navigate({ to: '/admin/articles' })}
			onSaved={() => void navigate({ to: '/admin/articles' })}
			onSessionExpired={() => {
				void resetSessionCache(queryClient, null);
				void navigate({
					to: '/login',
					search: { redirect: `/admin/articles/${articleId}` }
				});
			}}
		/>
	);
}
