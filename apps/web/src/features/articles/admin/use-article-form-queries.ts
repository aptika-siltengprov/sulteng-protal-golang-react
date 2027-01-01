import { useQuery } from '@tanstack/react-query';
import {
	TaxonomyApiError,
	listCategoriesQueryOptions,
	listTagsQueryOptions
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { ArticleApiError, getArticleQueryOptions } from '../queries';

interface UseArticleFormQueriesParams {
	articleId?: string;
	allowed: boolean;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

export function useArticleFormQueries({
	articleId,
	allowed,
	client,
	onSessionExpired
}: UseArticleFormQueriesParams) {
	const isEdit = Boolean(articleId);

	const articleBaseOptions = getArticleQueryOptions(articleId ?? '', client);
	const articleQuery = useQuery({
		...articleBaseOptions,
		enabled: allowed && isEdit,
		queryFn: async (ctx) => {
			try {
				return await articleBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof ArticleApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const categoriesBaseOptions = listCategoriesQueryOptions(
		{ contentType: 'article', status: 'active' },
		client
	);
	const categoriesQuery = useQuery({
		...categoriesBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await categoriesBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const tagsBaseOptions = listTagsQueryOptions({ status: 'active' }, client);
	const tagsQuery = useQuery({
		...tagsBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await tagsBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	return { articleQuery, categoriesQuery, tagsQuery };
}
