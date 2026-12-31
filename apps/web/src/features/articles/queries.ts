import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type PortalArticle = components['schemas']['Article'];
export type ArticleListResponse = components['schemas']['ArticleListResponse'];
export type ArticleStatus = components['schemas']['ArticleStatus'];
export type ArticleTaxonomyRef = components['schemas']['ArticleTaxonomyRef'];
export type PublicArticleDetailResponse = components['schemas']['PublicArticleDetailResponse'];
export type PublicArticleCategory = components['schemas']['Category'];
export type PublicArticleCategoryListResponse = components['schemas']['CategoryListResponse'];
export type CreateArticleRequest = components['schemas']['CreateArticleRequest'];
export type UpdateArticleRequest = components['schemas']['UpdateArticleRequest'];

export interface ListArticlesParams {
	search?: string;
	status?: ArticleStatus;
	categoryId?: string;
	archived?: boolean;
	page?: number;
	pageSize?: number;
}

export interface ListPublicArticlesParams {
	search?: string;
	categorySlug?: string;
	tagSlug?: string;
	page?: number;
	pageSize?: number;
}

export const articleKeys = {
	all: ['articles'] as const,
	lists: () => [...articleKeys.all, 'list'] as const,
	list: (params: ListArticlesParams) => [...articleKeys.lists(), params] as const,
	details: () => [...articleKeys.all, 'detail'] as const,
	detail: (id: string) => [...articleKeys.details(), id] as const,
	publicAll: () => [...articleKeys.all, 'public'] as const,
	publicLists: () => [...articleKeys.publicAll(), 'list'] as const,
	publicList: (params: ListPublicArticlesParams) => [...articleKeys.publicLists(), params] as const,
	publicDetails: () => [...articleKeys.publicAll(), 'detail'] as const,
	publicDetail: (slug: string) => [...articleKeys.publicDetails(), slug] as const,
	publicCategories: () => [...articleKeys.publicAll(), 'categories'] as const
};

export class ArticleApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'ArticleApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new ArticleApiError('Unable to reach the server. Please try again.', 0);
	}
}

function toArticleApiError(error: unknown, status: number, fallback: string): ArticleApiError {
	const problem = error as (ProblemDetailsLike & { type?: string }) | undefined;
	return new ArticleApiError(
		extractProblemMessage(problem, fallback),
		status,
		problem?.type,
		problem?.title
	);
}

function unwrapArticleResponse<T>(
	result: { data?: T; error?: unknown; response: Response },
	fallback: string
): T {
	if (result.error || !result.data) {
		throw toArticleApiError(result.error, result.response.status, fallback);
	}
	return result.data;
}

export function listArticlesQueryOptions(
	params: ListArticlesParams,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: articleKeys.list(params),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/articles', {
					params: {
						query: {
							search: params.search || undefined,
							status: params.status || undefined,
							categoryId: params.categoryId || undefined,
							archived: params.archived ?? false,
							page: params.page ?? 1,
							pageSize: params.pageSize ?? 10
						}
					}
				})
			);
			return unwrapArticleResponse(res, 'Failed to load articles.');
		}
	});
}

export function getArticleQueryOptions(
	id: string,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: articleKeys.detail(id),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/articles/{id}', {
					params: { path: { id } }
				})
			);
			return unwrapArticleResponse(res, 'Failed to load article.');
		}
	});
}

export function createArticleMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: CreateArticleRequest) => {
			const res = await sendRequest(() => client.POST('/articles', { body }));
			return unwrapArticleResponse(res, 'Failed to create article.');
		}
	});
}

export function updateArticleMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({ id, body }: { id: string; body: UpdateArticleRequest }) => {
			const res = await sendRequest(() =>
				client.PATCH('/articles/{id}', { params: { path: { id } }, body })
			);
			return unwrapArticleResponse(res, 'Failed to update article.');
		}
	});
}

export function archiveArticleMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string) => {
			const res = await sendRequest(() =>
				client.POST('/articles/{id}/archive', { params: { path: { id } } })
			);
			return unwrapArticleResponse(res, 'Failed to archive article.');
		}
	});
}

export function restoreArticleMutationOptions(client: typeof defaultApiClient = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string) => {
			const res = await sendRequest(() =>
				client.POST('/articles/{id}/restore', { params: { path: { id } } })
			);
			return unwrapArticleResponse(res, 'Failed to restore article.');
		}
	});
}

export function listPublicArticlesQueryOptions(
	params: ListPublicArticlesParams = {},
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: articleKeys.publicList(params),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/articles', {
					params: {
						query: {
							search: params.search || undefined,
							categorySlug: params.categorySlug || undefined,
							tagSlug: params.tagSlug || undefined,
							page: params.page ?? 1,
							pageSize: params.pageSize ?? 20
						}
					}
				})
			);
			return unwrapArticleResponse(res, 'Gagal memuat daftar artikel.');
		}
	});
}

export function getPublicArticleBySlugQueryOptions(
	slug: string,
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: articleKeys.publicDetail(slug),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/articles/{slug}', {
					params: { path: { slug } }
				})
			);
			return unwrapArticleResponse(res, 'Gagal memuat detail artikel.');
		}
	});
}

export function listPublicArticleCategoriesQueryOptions(
	client: typeof defaultApiClient = defaultApiClient
) {
	return queryOptions({
		queryKey: articleKeys.publicCategories(),
		queryFn: async () => {
			const res = await sendRequest(() =>
				client.GET('/public/categories', {
					params: {
						query: {
							contentType: 'article'
						}
					}
				})
			);
			return unwrapArticleResponse(res, 'Gagal memuat kategori artikel.');
		}
	});
}
