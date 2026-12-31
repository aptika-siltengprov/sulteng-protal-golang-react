import { useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import {
	ArticleApiError,
	getPublicArticleBySlugQueryOptions,
	listPublicArticlesQueryOptions,
	PortalArticleDetailPage,
	type PublicArticleDetailResponse
} from '@/features/articles';

const publicRouteApi = getRouteApi('/_public');

const SUGGESTED_ARTICLES_PARAMS = {
	page: 1,
	pageSize: 3
} as const;

export const Route = createFileRoute('/_public/berita/$slug')({
	loader: async ({ context, params }) => {
		let article: PublicArticleDetailResponse | null = null;
		let missing = false;

		try {
			article = await context.queryClient.ensureQueryData(
				getPublicArticleBySlugQueryOptions(params.slug, context.apiClient)
			);
		} catch (err) {
			if (err instanceof ArticleApiError && err.status === 404) {
				missing = true;
			}
			// Swallow non-404 errors here so client useQuery can render the retryable error state.
		}

		if (missing) {
			await context.queryClient
				.ensureQueryData(
					listPublicArticlesQueryOptions(SUGGESTED_ARTICLES_PARAMS, context.apiClient)
				)
				.catch(() => undefined);
		}

		return { article, missing };
	},
	head: ({ loaderData }) => {
		const match = loaderData?.article;
		return {
			meta: [
				{
					title: match
						? `${match.title} — sultengprov.go.id`
						: 'Artikel Tidak Ditemukan — sultengprov.go.id'
				},
				{
					name: 'description',
					content: match
						? (match.excerpt ?? match.title)
						: 'Publikasi yang Anda cari tidak tersedia di portal resmi Pemerintah Provinsi Sulawesi Tengah.'
				}
			]
		};
	},
	component: ArticleDetailRoute
});

function ArticleDetailRoute() {
	const { siteSettings } = publicRouteApi.useLoaderData();
	const loaderData = Route.useLoaderData();
	const { apiClient } = Route.useRouteContext();
	const { slug } = Route.useParams();
	const navigate = useNavigate();

	const detailQuery = useQuery({
		...getPublicArticleBySlugQueryOptions(slug, apiClient),
		enabled: !loaderData.missing
	});

	const isNotFound =
		loaderData.missing ||
		(detailQuery.error instanceof ArticleApiError && detailQuery.error.status === 404);

	const suggestedQuery = useQuery({
		...listPublicArticlesQueryOptions(SUGGESTED_ARTICLES_PARAMS, apiClient),
		enabled: isNotFound
	});

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: target.search?.type ? { type: target.search.type } : {},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleSlug: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleSlug } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventSlug: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventSlug } });
		},
		[navigate]
	);

	const handleOpenTag = useCallback(
		(tagSlug: string) => {
			void navigate({ to: '/berita', search: { tag: tagSlug } });
		},
		[navigate]
	);

	return (
		<PortalArticleDetailPage
			slug={slug}
			article={detailQuery.data ?? null}
			suggestedArticles={suggestedQuery.data?.items ?? []}
			isNotFound={isNotFound}
			isLoading={detailQuery.isLoading}
			isError={detailQuery.isError && !isNotFound}
			onRetry={() => {
				void detailQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
			onOpenTag={handleOpenTag}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
