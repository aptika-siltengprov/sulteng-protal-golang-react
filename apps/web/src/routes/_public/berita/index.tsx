import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { z } from 'zod';
import type { PortalNavigateFn } from '@/components/portal';
import {
	listPublicArticleCategoriesQueryOptions,
	listPublicArticlesQueryOptions,
	PortalNewsPage,
	type ListPublicArticlesParams
} from '@/features/articles';
import { listPublicEventsQueryOptions, type ListPublicEventsParams } from '@/features/events';

const NEWS_AGENDA_PARAMS: ListPublicEventsParams = {
	timeframe: 'upcoming',
	page: 1,
	pageSize: 5
};

const beritaSearchSchema = z.object({
	category: z
		.string()
		.trim()
		.transform((value) => value || undefined)
		.optional()
		.catch(undefined),
	tag: z
		.string()
		.trim()
		.transform((value) => value || undefined)
		.optional()
		.catch(undefined),
	q: z
		.string()
		.trim()
		.transform((value) => value || undefined)
		.optional()
		.catch(undefined)
});

type BeritaSearch = z.infer<typeof beritaSearchSchema>;

function toArticleListParams(search: BeritaSearch): ListPublicArticlesParams {
	return {
		categorySlug: search.category,
		tagSlug: search.tag,
		search: search.q,
		page: 1,
		pageSize: 20
	};
}

export const Route = createFileRoute('/_public/berita/')({
	validateSearch: beritaSearchSchema,
	loaderDeps: ({ search }) => ({
		category: search.category,
		tag: search.tag,
		q: search.q
	}),
	loader: async ({ context, deps }) => {
		const articleListParams = toArticleListParams(deps);
		await Promise.allSettled([
			context.queryClient.ensureQueryData(
				listPublicArticlesQueryOptions(articleListParams, context.apiClient)
			),
			context.queryClient.ensureQueryData(
				listPublicArticleCategoriesQueryOptions(context.apiClient)
			),
			context.queryClient.ensureQueryData(
				listPublicEventsQueryOptions(NEWS_AGENDA_PARAMS, context.apiClient)
			)
		]);
	},
	head: () => ({
		meta: [
			{ title: 'Berita, Pengumuman & Uji Publik Kebijakan — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Siaran pers resmi, jadwal agenda daerah, jam pelayanan, serta ruang konsultasi publik terbuka untuk rancangan Raperda dan kebijakan Pemerintah Provinsi Sulawesi Tengah.'
			}
		]
	}),
	component: NewsRoute
});

function NewsRoute() {
	const { apiClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	const articleListParams = toArticleListParams(search);
	const articlesQuery = useQuery(listPublicArticlesQueryOptions(articleListParams, apiClient));
	const categoriesQuery = useQuery(listPublicArticleCategoriesQueryOptions(apiClient));
	const agendaQuery = useQuery(listPublicEventsQueryOptions(NEWS_AGENDA_PARAMS, apiClient));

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
		(slug: string) => {
			void navigate({ to: '/berita/$slug', params: { slug } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(slug: string) => {
			void navigate({ to: '/acara/$slug', params: { slug } });
		},
		[navigate]
	);

	const handleCategoryChange = useCallback(
		(categorySlug: string) => {
			void navigate({
				search: (prev) => ({
					...prev,
					category: categorySlug || undefined
				})
			});
		},
		[navigate]
	);

	const handleClearTag = useCallback(() => {
		void navigate({
			search: (prev) => ({
				...prev,
				tag: undefined
			})
		});
	}, [navigate]);

	return (
		<PortalNewsPage
			articles={articlesQuery.data?.items ?? []}
			categories={categoriesQuery.data?.items ?? []}
			activeCategorySlug={search.category ?? ''}
			activeTagSlug={search.tag ?? ''}
			isArticlesError={articlesQuery.isError}
			isArticlesLoading={articlesQuery.isLoading}
			onRetryArticles={() => {
				void articlesQuery.refetch();
			}}
			onCategoryChange={handleCategoryChange}
			onClearTag={handleClearTag}
			events={agendaQuery.data?.items ?? []}
			isEventsError={agendaQuery.isError}
			isEventsLoading={agendaQuery.isLoading}
			onRetryEvents={() => {
				void agendaQuery.refetch();
			}}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
		/>
	);
}
