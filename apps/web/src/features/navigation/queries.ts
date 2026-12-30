import { mutationOptions, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { NavCta, NavMenuItem, NavVariantId, PublicPortalNavigation } from './model';

type ApiPublicPortalNavigation = components['schemas']['PublicPortalNavigation'];
type ApiAdminPortalNavigation = components['schemas']['AdminPortalNavigation'];
export type UpdatePortalNavigationRequest = components['schemas']['UpdatePortalNavigationRequest'];

export interface PortalNavigationActor {
	id: string;
	displayName: string;
}

export interface AdminPortalNavigation {
	variant: NavVariantId;
	cta: NavCta;
	menus: NavMenuItem[];
	version: number;
	updatedAt: string;
	updatedBy: PortalNavigationActor | null;
}

export const navigationKeys = {
	all: ['navigation'] as const,
	public: ['navigation', 'public'] as const,
	admin: ['navigation', 'admin'] as const
};

export class NavigationApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'NavigationApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

function fromApiPublicNavigation(data: ApiPublicPortalNavigation): PublicPortalNavigation {
	return {
		variant: data.variant,
		cta: data.cta,
		menus: data.menus,
		updatedAt: data.updatedAt
	};
}

function fromApiAdminNavigation(data: ApiAdminPortalNavigation): AdminPortalNavigation {
	return {
		variant: data.variant,
		cta: data.cta,
		menus: data.menus,
		version: data.version,
		updatedAt: data.updatedAt,
		updatedBy: data.updatedBy ?? null
	};
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new NavigationApiError('Unable to reach the server. Please try again.', 0);
	}
}

function unwrapResponse<T>(
	result: { data?: T; error?: unknown; response: Response },
	fallback: string
): T {
	if (result.error || !result.data) {
		const problem = result.error as (ProblemDetailsLike & { type?: string }) | undefined;
		throw new NavigationApiError(
			extractProblemMessage(problem, fallback),
			result.response.status,
			problem?.type,
			problem?.title
		);
	}
	return result.data;
}

export function publicNavigationQueryOptions(client = defaultApiClient) {
	return queryOptions({
		queryKey: navigationKeys.public,
		queryFn: async (): Promise<PublicPortalNavigation> => {
			const result = await sendRequest(() => client.GET('/navigation'));
			return fromApiPublicNavigation(unwrapResponse(result, 'Unable to load portal navigation.'));
		}
	});
}

export function adminNavigationQueryOptions(client = defaultApiClient) {
	return queryOptions({
		queryKey: navigationKeys.admin,
		queryFn: async (): Promise<AdminPortalNavigation> => {
			const result = await sendRequest(() => client.GET('/admin/navigation'));
			return fromApiAdminNavigation(unwrapResponse(result, 'Unable to load portal navigation.'));
		}
	});
}

export function updateAdminNavigationMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: UpdatePortalNavigationRequest): Promise<AdminPortalNavigation> => {
			const result = await sendRequest(() => client.PUT('/admin/navigation', { body }));
			return fromApiAdminNavigation(unwrapResponse(result, 'Unable to save portal navigation.'));
		}
	});
}

export function useUpdateAdminNavigationMutation(client = defaultApiClient) {
	const queryClient = useQueryClient();
	return useMutation({
		...updateAdminNavigationMutationOptions(client),
		onSuccess: (updated) => {
			queryClient.setQueryData(navigationKeys.admin, updated);
			void queryClient.invalidateQueries({ queryKey: navigationKeys.admin });
			void queryClient.invalidateQueries({ queryKey: navigationKeys.public });
		}
	});
}
