import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type StaffMemberDetail = components['schemas']['StaffMemberDetail'];
export type StaffMemberListResponse = components['schemas']['StaffMemberListResponse'];
export type StaffRole = components['schemas']['StaffRole'];
export type StaffStatus = components['schemas']['StaffStatus'];
export type CreateStaffMemberRequest = components['schemas']['CreateStaffMemberRequest'];
export type UpdateStaffMemberRequest = components['schemas']['UpdateStaffMemberRequest'];
export type ResetStaffPasswordRequest = components['schemas']['ResetStaffPasswordRequest'];

export interface ListStaffMembersParams {
	search?: string;
	role?: StaffRole;
	status?: StaffStatus;
	page: number;
	pageSize: number;
}

export const staffKeys = {
	all: ['staff-members'] as const,
	lists: () => [...staffKeys.all, 'list'] as const,
	list: (params: ListStaffMembersParams) => [...staffKeys.lists(), params] as const,
	detail: (id: string) => [...staffKeys.all, 'detail', id] as const
};

export class StaffApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'StaffApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new StaffApiError('Unable to reach the server. Please try again.', 0);
	}
}

function toStaffApiError(error: unknown, status: number, fallback: string): StaffApiError {
	const problem = error as (ProblemDetailsLike & { type?: string }) | undefined;
	return new StaffApiError(
		extractProblemMessage(problem, fallback),
		status,
		problem?.type,
		problem?.title
	);
}

export function listStaffMembersQueryOptions(
	params: ListStaffMembersParams,
	client = defaultApiClient
) {
	return queryOptions({
		queryKey: staffKeys.list(params),
		queryFn: async (): Promise<StaffMemberListResponse> => {
			const query: {
				search?: string;
				role?: StaffRole;
				status?: StaffStatus;
				page: number;
				pageSize: number;
			} = {
				page: params.page,
				pageSize: params.pageSize
			};

			const trimmedSearch = params.search?.trim();
			if (trimmedSearch) {
				query.search = trimmedSearch;
			}
			if (params.role) {
				query.role = params.role;
			}
			if (params.status) {
				query.status = params.status;
			}

			const result = await sendRequest(() => client.GET('/staff-members', { params: { query } }));

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to load staff members.'
				);
			}

			return result.data;
		}
	});
}

export function createStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: CreateStaffMemberRequest): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() => client.POST('/staff-members', { body }));

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to create staff member.'
				);
			}

			return result.data;
		}
	});
}

export function updateStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({
			id,
			body
		}: {
			id: string;
			body: UpdateStaffMemberRequest;
		}): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.PATCH('/staff-members/{id}', {
					params: { path: { id } },
					body
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to update staff member.'
				);
			}

			return result.data;
		}
	});
}

export function disableStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.POST('/staff-members/{id}/disable', {
					params: { path: { id } }
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to disable staff member.'
				);
			}

			return result.data;
		}
	});
}

export function enableStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.POST('/staff-members/{id}/enable', {
					params: { path: { id } }
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to enable staff member.'
				);
			}

			return result.data;
		}
	});
}

export function deleteStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.DELETE('/staff-members/{id}', {
					params: { path: { id } }
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to delete staff member.'
				);
			}

			return result.data;
		}
	});
}

export function restoreStaffMemberMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (id: string): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.POST('/staff-members/{id}/restore', {
					params: { path: { id } }
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(
					result.error,
					result.response.status,
					'Unable to restore staff member.'
				);
			}

			return result.data;
		}
	});
}

export function resetStaffMemberPasswordMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async ({
			id,
			body
		}: {
			id: string;
			body: ResetStaffPasswordRequest;
		}): Promise<StaffMemberDetail> => {
			const result = await sendRequest(() =>
				client.POST('/staff-members/{id}/reset-password', {
					params: { path: { id } },
					body
				})
			);

			if (result.error || !result.data) {
				throw toStaffApiError(result.error, result.response.status, 'Unable to reset password.');
			}

			return result.data;
		}
	});
}
