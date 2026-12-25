import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageArticles } from '@/features/auth';
import {
	ARTICLE_STATUSES,
	ArticlesManagementPage,
	listArticlesQueryOptions,
	type ArticleDirectorySearch
} from '@/features/articles';
import { asOptionalEnum, asOptionalInt, asOptionalString, asPageSize } from '@/lib/search-params';

export const Route = createFileRoute('/admin/articles/')({
	ssr: false,
	staticData: {
		breadcrumb: 'Articles',
		title: 'Articles',
		description: 'Manage portal articles, taxonomy, and publication status.'
	},
	validateSearch: (search: Record<string, unknown>): ArticleDirectorySearch => ({
		page: asOptionalInt(search.page),
		pageSize: asPageSize(search.pageSize),
		search: asOptionalString(search.search),
		status: asOptionalEnum(search.status, ARTICLE_STATUSES),
		categoryId: asOptionalString(search.categoryId),
		archived: search.archived === true || search.archived === 'true' ? true : undefined
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		if (!canManageArticles(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listArticlesQueryOptions(
					{
						search: deps.search,
						status: deps.status,
						categoryId: deps.categoryId,
						archived: deps.archived ?? false,
						page: deps.page ?? 1,
						pageSize: deps.pageSize ?? 10
					},
					context.apiClient
				)
			);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: ArticlesListRoute
});

function ArticlesListRoute() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	return (
		<ArticlesManagementPage
			currentStaff={staffMember}
			client={apiClient}
			search={search}
			onSearchChange={(opts) => {
				void navigate({ search: opts.search });
			}}
			onCreateNew={() => {
				void navigate({ to: '/admin/articles/new' });
			}}
			onEditArticle={(articleId) => {
				void navigate({ to: '/admin/articles/$articleId', params: { articleId } });
			}}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/articles' }
				});
			}}
		/>
	);
}
