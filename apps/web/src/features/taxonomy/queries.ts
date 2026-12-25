import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { TaxonomyActionKind } from './model';

export type Category = components['schemas']['Category'];
export type CategoryListResponse = components['schemas']['CategoryListResponse'];
export type CategoryStatus = components['schemas']['CategoryStatus'];
export type CategoryStatusFilter = components['schemas']['CategoryStatusFilter'];
export type ContentType = components['schemas']['ContentType'];
export type CreateCategoryRequest = components['schemas']['CreateCategoryRequest'];
export type UpdateCategoryRequest = components['schemas']['UpdateCategoryRequest'];

export type Tag = components['schemas']['Tag'];
export type TagListResponse = components['schemas']['TagListResponse'];
export type TagStatus = components['schemas']['TagStatus'];
export type TagStatusFilter = components['schemas']['TagStatusFilter'];
export type CreateTagRequest = components['schemas']['CreateTagRequest'];
export type UpdateTagRequest = components['schemas']['UpdateTagRequest'];

export interface ListCategoriesParams {
	contentType?: ContentType;
	status?: CategoryStatusFilter;
	search?: string;
}

export interface ListTagsParams {
	status?: TagStatusFilter;
	search?: string;
}

export const taxonomyKeys = {
	all: ['taxonomy'] as const,
	categories: () => [...taxonomyKeys.all, 'categories'] as const,
	categoryList: (params: ListCategoriesParams) =>
		[...taxonomyKeys.categories(), 'list', params] as const,
	tags: () => [...taxonomyKeys.all, 'tags'] as const,
	tagList: (params: ListTagsParams) => [...taxonomyKeys.tags(), 'list', params] as const
};

export class TaxonomyApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'TaxonomyApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new TaxonomyApiError('Unable to reach the server. Please try again.', 0);
	}
}

function toTaxonomyApiError(error: unknown, status: number, fallback: string): TaxonomyApiError {
	const problem = error as (ProblemDetailsLike & { type?: string }) | undefined;
	return new TaxonomyApiError(
		extractProblemMessage(problem, fallback),
		status,
		problem?.type,
		problem?.title
	);
}

function unwrapTaxonomyResponse<T>(
	result: { data?: T; error?: unknown; response: Response },
	fallback: string
): T {
	if (result.error || !result.data) {
		throw toTaxonomyApiError(result.error, result.response.status, fallback);
	}
	return result.data;
}

export function withSessionExpiry<T>(
	queryFn: () => T | Promise<T>,
	onSessionExpired?: () => void
): () => Promise<T> {
	return async () => {
		try {
			return await queryFn();
		} catch (err) {
			if (err instanceof TaxonomyApiError && err.status === 401) {
				onSessionExpired?.();
			}
			throw err;
		}
	};
}

export async function executeTaxonomyAction(
	kind: TaxonomyActionKind,
	id: string,
	mutations: {
		archive: (id: string) => Promise<unknown>;
		restore: (id: string) => Promise<unknown>;
		remove: (id: string) => Promise<unknown>;
	}
): Promise<void> {
	if (kind === 'archive') {
		await mutations.archive(id);
	} else if (kind === 'restore') {
		await mutations.restore(id);
	} else {
		await mutations.remove(id);
	}
}

export function listCategoriesQueryOptions(
	params: ListCategoriesParams,
	client = defaultApiClient
) {
	return queryOptions({
		queryKey: taxonomyKeys.categoryList(params),
		queryFn: async (): Promise<CategoryListResponse> => {
			const query: {
				contentType?: ContentType;
				status?: CategoryStatusFilter;
				search?: string;
			} = {};

			if (params.contentType) {
				query.contentType = params.contentType;
			}
			if (params.status) {
				query.status = params.status;
			}
			const trimmedSearch = params.search?.trim();
			if (trimmedSearch) {
				query.search = trimmedSearch;
			}

			const result = await sendRequest(() => client.GET('/categories', { params: { query } }));
			return unwrapTaxonomyResponse(result, 'Unable to load categories.');
		}
	});
}

export function createCategoryMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: CreateCategoryRequest): Promise<Category> => {
			const result = await sendRequest(() => client.POST('/categories', { body }));
			return unwrapTaxonomyResponse(result, 'Unable to create category.');
		}
	});
}

export function updateCategoryMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({
			id,
			body
		}: {
			id: string;
			body: UpdateCategoryRequest;
		}): Promise<Category> => {
			const result = await sendRequest(() =>
				client.PATCH('/categories/{id}', {
					params: { path: { id } },
					body
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to update category.');
		}
	});
}

export function archiveCategoryMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<Category> => {
			const result = await sendRequest(() =>
				client.POST('/categories/{id}/archive', {
					params: { path: { id } }
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to archive category.');
		}
	});
}

export function restoreCategoryMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<Category> => {
			const result = await sendRequest(() =>
				client.POST('/categories/{id}/restore', {
					params: { path: { id } }
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to restore category.');
		}
	});
}

export function deleteCategoryMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<void> => {
			const result = await sendRequest(() =>
				client.DELETE('/categories/{id}', {
					params: { path: { id } }
				})
			);
			if (result.error) {
				throw toTaxonomyApiError(
					result.error,
					result.response.status,
					'Unable to delete category.'
				);
			}
		}
	});
}

export function listTagsQueryOptions(params: ListTagsParams, client = defaultApiClient) {
	return queryOptions({
		queryKey: taxonomyKeys.tagList(params),
		queryFn: async (): Promise<TagListResponse> => {
			const query: {
				status?: TagStatusFilter;
				search?: string;
			} = {};

			if (params.status) {
				query.status = params.status;
			}
			const trimmedSearch = params.search?.trim();
			if (trimmedSearch) {
				query.search = trimmedSearch;
			}

			const result = await sendRequest(() => client.GET('/tags', { params: { query } }));
			return unwrapTaxonomyResponse(result, 'Unable to load tags.');
		}
	});
}

export function createTagMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: CreateTagRequest): Promise<Tag> => {
			const result = await sendRequest(() => client.POST('/tags', { body }));
			return unwrapTaxonomyResponse(result, 'Unable to create tag.');
		}
	});
}

export function updateTagMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({ id, body }: { id: string; body: UpdateTagRequest }): Promise<Tag> => {
			const result = await sendRequest(() =>
				client.PATCH('/tags/{id}', {
					params: { path: { id } },
					body
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to update tag.');
		}
	});
}

export function archiveTagMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<Tag> => {
			const result = await sendRequest(() =>
				client.POST('/tags/{id}/archive', {
					params: { path: { id } }
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to archive tag.');
		}
	});
}

export function restoreTagMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<Tag> => {
			const result = await sendRequest(() =>
				client.POST('/tags/{id}/restore', {
					params: { path: { id } }
				})
			);
			return unwrapTaxonomyResponse(result, 'Unable to restore tag.');
		}
	});
}

export function deleteTagMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<void> => {
			const result = await sendRequest(() =>
				client.DELETE('/tags/{id}', {
					params: { path: { id } }
				})
			);
			if (result.error) {
				throw toTaxonomyApiError(result.error, result.response.status, 'Unable to delete tag.');
			}
		}
	});
}
