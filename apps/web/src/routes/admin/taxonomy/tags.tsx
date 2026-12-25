import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageTaxonomy } from '@/features/auth';
import {
	TAG_STATUS_FILTERS,
	TagManagementPage,
	listTagsQueryOptions,
	type TagDirectorySearch
} from '@/features/taxonomy';
import { asOptionalEnum, asOptionalString, asPageSize } from '@/lib/search-params';

export const Route = createFileRoute('/admin/taxonomy/tags')({
	ssr: false,
	staticData: {
		breadcrumb: 'Tags',
		title: 'Tags',
		description: 'Manage cross-cutting Tags, slugs, and archive status.'
	},
	validateSearch: (search: Record<string, unknown>): TagDirectorySearch => ({
		pageSize: asPageSize(search.pageSize),
		search: asOptionalString(search.search),
		status: asOptionalEnum(search.status, TAG_STATUS_FILTERS)
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		if (!canManageTaxonomy(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listTagsQueryOptions(
					{
						status: deps.status ?? 'all',
						search: deps.search
					},
					context.apiClient
				)
			);
		} catch {
			// The page handles 401 redirects and retryable fetch errors.
		}
	},
	component: TagsPage
});

function TagsPage() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	return (
		<TagManagementPage
			currentStaff={staffMember}
			client={apiClient}
			search={search}
			onSearchChange={(opts) => {
				void navigate({ search: opts.search });
			}}
			onSessionExpired={() => {
				queryClient.setQueryData(authKeys.me(), null);
				void navigate({
					to: '/login',
					search: { redirect: '/admin/taxonomy/tags' }
				});
			}}
		/>
	);
}
