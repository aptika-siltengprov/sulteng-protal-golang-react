import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageArticles } from '@/features/auth';
import {
	ArticleFormPage,
	getArticleQueryOptions,
	listActiveArticleCategoriesQueryOptions,
	listActiveTagsQueryOptions
} from '@/features/articles';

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
					listActiveArticleCategoriesQueryOptions(context.apiClient)
				),
				context.queryClient.ensureQueryData(listActiveTagsQueryOptions(context.apiClient))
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
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: `/admin/articles/${articleId}` }
				});
			}}
		/>
	);
}
