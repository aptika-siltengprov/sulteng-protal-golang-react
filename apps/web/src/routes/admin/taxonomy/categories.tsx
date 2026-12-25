import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { authKeys, canManageTaxonomy } from '@/features/auth';
import {
	CATEGORY_STATUS_FILTERS,
	CONTENT_TYPES,
	CategoryManagementPage,
	listCategoriesQueryOptions,
	type CategoryDirectorySearch
} from '@/features/taxonomy';
import { asOptionalEnum, asOptionalInt, asOptionalString, asPageSize } from '@/lib/search-params';

export const Route = createFileRoute('/admin/taxonomy/categories')({
	ssr: false,
	staticData: {
		breadcrumb: 'Categories',
		title: 'Categories',
		description: 'Manage Article and Event Categories, slugs, and archive status.'
	},
	validateSearch: (search: Record<string, unknown>): CategoryDirectorySearch => ({
		page: asOptionalInt(search.page),
		pageSize: asPageSize(search.pageSize),
		search: asOptionalString(search.search),
		contentType: asOptionalEnum(search.contentType, CONTENT_TYPES),
		status: asOptionalEnum(search.status, CATEGORY_STATUS_FILTERS)
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		if (!canManageTaxonomy(context.staffMember.roles)) {
			return;
		}
		try {
			await context.queryClient.ensureQueryData(
				listCategoriesQueryOptions(
					{
						contentType: deps.contentType,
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
	component: CategoriesPage
});

function CategoriesPage() {
	const { staffMember, apiClient, queryClient } = Route.useRouteContext();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });

	return (
		<CategoryManagementPage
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
					search: { redirect: '/admin/taxonomy/categories' }
				});
			}}
		/>
	);
}
