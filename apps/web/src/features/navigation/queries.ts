import { queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { PublicPortalNavigation } from './model';

type ApiPublicPortalNavigation = components['schemas']['PublicPortalNavigation'];

export const navigationKeys = {
	all: ['navigation'] as const,
	public: ['navigation', 'public'] as const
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
