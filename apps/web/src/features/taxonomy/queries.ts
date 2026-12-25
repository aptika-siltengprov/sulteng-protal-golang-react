import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type Category = components['schemas']['Category'];
export type CategoryListResponse = components['schemas']['CategoryListResponse'];
export type CategoryStatus = components['schemas']['CategoryStatus'];
export type CategoryStatusFilter = components['schemas']['CategoryStatusFilter'];
export type ContentType = components['schemas']['ContentType'];
export type CreateCategoryRequest = components['schemas']['CreateCategoryRequest'];
export type UpdateCategoryRequest = components['schemas']['UpdateCategoryRequest'];

export interface ListCategoriesParams {
	contentType?: ContentType;
	status?: CategoryStatusFilter;
	search?: string;
}

export const taxonomyKeys = {
	all: ['taxonomy'] as const,
	categories: () => [...taxonomyKeys.all, 'categories'] as const,
	categoryList: (params: ListCategoriesParams) =>
		[...taxonomyKeys.categories(), 'list', params] as const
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
