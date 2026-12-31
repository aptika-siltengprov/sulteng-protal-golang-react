import { useQuery } from '@tanstack/react-query';
import {
	TaxonomyApiError,
	listCategoriesQueryOptions,
	listTagsQueryOptions
} from '@/features/taxonomy';
import type { apiClient } from '@/lib/api/client';
import {
	EventApiError,
	getEventQueryOptions,
	listEventRelatedArticlesQueryOptions
} from '../queries';

interface UseEventFormQueriesOptions {
	eventId?: string;
	allowed: boolean;
	client: typeof apiClient;
	onSessionExpired?: () => void;
}

export function useEventFormQueries({
	eventId,
	allowed,
	client,
	onSessionExpired
}: UseEventFormQueriesOptions) {
	function expireSessionOn401<TCtx, TData>(queryFn: (ctx: TCtx) => TData | Promise<TData>) {
		return async (ctx: TCtx) => {
			try {
				return await queryFn(ctx);
			} catch (err) {
				if (
					(err instanceof EventApiError || err instanceof TaxonomyApiError) &&
					err.status === 401
				) {
					onSessionExpired?.();
				}
				throw err;
			}
		};
	}

	const eventOptions = getEventQueryOptions(eventId ?? '', client);
	const eventQuery = useQuery({
		...eventOptions,
		enabled: allowed && Boolean(eventId),
		queryFn: expireSessionOn401(eventOptions.queryFn!)
	});
	const categoriesOptions = listCategoriesQueryOptions(
		{ contentType: 'event', status: 'active' },
		client
	);
	const categoriesQuery = useQuery({
		...categoriesOptions,
		enabled: allowed,
		queryFn: expireSessionOn401(categoriesOptions.queryFn!)
	});
	const tagsOptions = listTagsQueryOptions({ status: 'active' }, client);
	const tagsQuery = useQuery({
		...tagsOptions,
		enabled: allowed,
		queryFn: expireSessionOn401(tagsOptions.queryFn!)
	});
	const relatedArticlesOptions = listEventRelatedArticlesQueryOptions(client);
	const relatedArticlesQuery = useQuery({
		...relatedArticlesOptions,
		enabled: allowed,
		queryFn: expireSessionOn401(relatedArticlesOptions.queryFn!)
	});

	return { eventQuery, categoriesQuery, tagsQuery, relatedArticlesQuery };
}
