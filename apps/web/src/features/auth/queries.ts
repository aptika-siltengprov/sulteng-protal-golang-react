import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/lib/api';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { type LoginInput } from './model';

export type StaffMember = components['schemas']['StaffMember'];

export const authKeys = {
	all: ['auth'] as const,
	me: () => [...authKeys.all, 'me'] as const
};

export async function resetSessionCache(
	queryClient: QueryClient,
	staffMember: StaffMember | null
): Promise<void> {
	await queryClient.cancelQueries({
		predicate: (query) => query.queryKey[0] !== authKeys.all[0]
	});
	queryClient.removeQueries({
		predicate: (query) => query.queryKey[0] !== authKeys.all[0]
	});
	queryClient.setQueryData(authKeys.me(), staffMember);
}

export class AuthApiError extends Error {
	status: number;
	type?: string;

	constructor(message: string, status: number, type?: string) {
		super(message);
		this.name = 'AuthApiError';
		this.status = status;
		this.type = type;
	}
}

export interface ChangePasswordInput {
	newPassword: string;
	currentPassword?: string;
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new Error('Unable to reach the server. Please try again.');
	}
}

export function isTempPasswordExpiredError(error: unknown): error is AuthApiError {
	return error instanceof AuthApiError && error.status === 401 && /expired/i.test(error.message);
}

export function meQueryOptions(client = defaultApiClient) {
	return queryOptions({
		queryKey: authKeys.me(),
		staleTime: 5_000,
		retry: (failureCount, error) => !isTempPasswordExpiredError(error) && failureCount < 3,
		queryFn: async (): Promise<StaffMember | null> => {
			const result = await sendRequest(() => client.GET('/auth/me'));

			if (result.response.status === 401) {
				const problem = result.error as (ProblemDetailsLike & { type?: string }) | undefined;
				const authError = new AuthApiError(
					extractProblemMessage(problem, 'Authentication required.'),
					401,
					problem?.type
				);
				if (isTempPasswordExpiredError(authError)) {
					throw authError;
				}
				return null;
			}

			if (result.error || !result.data) {
				throw new Error(extractProblemMessage(result.error, 'Unable to verify session.'));
			}

			return result.data;
		}
	});
}

export function loginMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (input: LoginInput): Promise<StaffMember> => {
			const result = await sendRequest(() =>
				client.POST('/auth/login', {
					body: {
						email: input.email,
						password: input.password,
						stayLoggedIn: input.stayLoggedIn
					}
				})
			);

			if (result.error || !result.data) {
				throw new Error(
					extractProblemMessage(result.error, 'Unable to sign in. Please try again.')
				);
			}

			return result.data;
		}
	});
}

export function logoutMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (): Promise<void> => {
			const result = await sendRequest(() => client.POST('/auth/logout'));

			if (!result.response.ok) {
				throw new Error('Unable to sign out. Please try again.');
			}
		}
	});
}

export function changePasswordMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (input: ChangePasswordInput): Promise<StaffMember> => {
			const body =
				input.currentPassword !== undefined
					? { currentPassword: input.currentPassword, newPassword: input.newPassword }
					: { newPassword: input.newPassword };

			const result = await sendRequest(() => client.POST('/auth/change-password', { body }));

			if (result.error || !result.data) {
				const problem = result.error as
					{ detail?: string; title?: string; type?: string } | undefined;
				throw new AuthApiError(
					extractProblemMessage(problem, 'Unable to update password. Please try again.'),
					result.response.status,
					problem?.type
				);
			}

			return result.data;
		}
	});
}
