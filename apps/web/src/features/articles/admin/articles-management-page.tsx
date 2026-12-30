import { RiAddLine, RiErrorWarningLine } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { DataTable } from '@/components/common/data-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageArticles, type StaffMember } from '@/features/auth';
import { TaxonomyApiError, listCategoriesQueryOptions } from '@/features/taxonomy';
import { useDebouncedSearchParam } from '@/hooks/use-debounced-search-param';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { PAGE_SIZE_OPTIONS } from '@/lib/search-params';
import { getArticleColumns } from './articles-columns';
import { ArticlesToolbar } from './articles-toolbar';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, type ArticleDirectorySearch } from '../model';
import {
	ArticleApiError,
	archiveArticleMutationOptions,
	articleKeys,
	listArticlesQueryOptions,
	restoreArticleMutationOptions,
	updateArticleMutationOptions,
	type ListArticlesParams,
	type PortalArticle
} from '../queries';

export interface ArticlesManagementPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	search?: ArticleDirectorySearch;
	onSearchChange?: (opts: {
		search: (prev: ArticleDirectorySearch) => ArticleDirectorySearch;
	}) => void;
	onCreateNew: () => void;
	onEditArticle: (articleId: string) => void;
	onSessionExpired?: () => void;
}

export function ArticlesManagementPage({
	currentStaff,
	client = defaultApiClient,
	search: controlledSearch,
	onSearchChange,
	onCreateNew,
	onEditArticle,
	onSessionExpired
}: ArticlesManagementPageProps) {
	const queryClient = useQueryClient();
	const [internalSearch, setInternalSearch] = useState<ArticleDirectorySearch>({});
	const [actionError, setActionError] = useState<string | null>(null);

	const searchState = controlledSearch ?? internalSearch;
	const navigateSearch = useCallback(
		(opts: { search: (prev: ArticleDirectorySearch) => ArticleDirectorySearch }) => {
			if (onSearchChange) {
				onSearchChange(opts);
			} else {
				setInternalSearch((prev) => opts.search(prev));
			}
		},
		[onSearchChange]
	);

	const [localSearch, setLocalSearch] = useDebouncedSearchParam(searchState.search, navigateSearch);

	const allowed = canManageArticles(currentStaff.roles);
	const page = searchState.page ?? DEFAULT_PAGE;
	const pageSize = searchState.pageSize ?? DEFAULT_PAGE_SIZE;

	const params: ListArticlesParams = {
		search: searchState.search,
		status: searchState.status,
		categoryId: searchState.categoryId,
		archived: searchState.archived ?? false,
		page,
		pageSize
	};

	const articlesBaseOptions = listArticlesQueryOptions(params, client);
	const articlesQuery = useQuery({
		...articlesBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await articlesBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof ArticleApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const categoriesBaseOptions = listCategoriesQueryOptions(
		{ contentType: 'article', status: 'active' },
		client
	);
	const categoriesQuery = useQuery({
		...categoriesBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await categoriesBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
	});

	const updateMutation = useMutation(updateArticleMutationOptions(client));
	const archiveMutation = useMutation(archiveArticleMutationOptions(client));
	const restoreMutation = useMutation(restoreArticleMutationOptions(client));

	const handleError = useCallback(
		(error: unknown) => {
			if (error instanceof ArticleApiError && error.status === 401) {
				onSessionExpired?.();
				return;
			}
			setActionError(error instanceof Error ? error.message : 'Action failed.');
		},
		[onSessionExpired]
	);

	const invalidate = useCallback(() => {
		void queryClient.invalidateQueries({ queryKey: articleKeys.all });
	}, [queryClient]);

	const handleStatusChange = useCallback(
		async (article: PortalArticle, status: 'published' | 'draft') => {
			setActionError(null);
			try {
				await updateMutation.mutateAsync({
					id: article.id,
					body: { status }
				});
				invalidate();
			} catch (error) {
				handleError(error);
			}
		},
		[handleError, invalidate, updateMutation]
	);

	const handleArchive = useCallback(
		async (article: PortalArticle) => {
			setActionError(null);
			try {
				await archiveMutation.mutateAsync(article.id);
				invalidate();
			} catch (error) {
				handleError(error);
			}
		},
		[archiveMutation, handleError, invalidate]
	);

	const handleRestore = useCallback(
		async (article: PortalArticle) => {
			setActionError(null);
			try {
				await restoreMutation.mutateAsync(article.id);
				invalidate();
			} catch (error) {
				handleError(error);
			}
		},
		[handleError, invalidate, restoreMutation]
	);

	const columns = useMemo(
		() =>
			getArticleColumns({
				onEdit: (article) => onEditArticle(article.id),
				onPublish: (article) => void handleStatusChange(article, 'published'),
				onSetDraft: (article) => void handleStatusChange(article, 'draft'),
				onArchive: (article) => void handleArchive(article),
				onRestore: (article) => void handleRestore(article)
			}),
		[handleArchive, handleRestore, handleStatusChange, onEditArticle]
	);

	if (!allowed) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Access denied</AlertTitle>
				<AlertDescription>
					An administrator or editor role is required to manage articles.
				</AlertDescription>
			</Alert>
		);
	}

	const hasActiveFilters = Boolean(
		searchState.search || searchState.status || searchState.categoryId || searchState.archived
	);

	const clearAllFilters = () => {
		navigateSearch({
			search: (prev) => ({
				...prev,
				status: undefined,
				categoryId: undefined,
				archived: undefined,
				page: 1
			})
		});
	};

	const categories = categoriesQuery.data?.items ?? [];
	const categoriesErrorStatus =
		categoriesQuery.error instanceof TaxonomyApiError ? categoriesQuery.error.status : 0;
	const items = articlesQuery.data?.items ?? [];
	const totalItems = articlesQuery.data?.totalItems ?? 0;
	const totalPages = articlesQuery.data?.totalPages ?? 0;

	return (
		<>
			<HeaderActions>
				<Button onClick={onCreateNew}>
					<RiAddLine />
					Create article
				</Button>
			</HeaderActions>

			{actionError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Unable to update article</AlertTitle>
					<AlertDescription>{actionError}</AlertDescription>
				</Alert>
			) : null}

			{categoriesQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>
						{categoriesErrorStatus === 403
							? 'Category filters unavailable'
							: 'Unable to load category filters'}
					</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>{categoriesQuery.error.message}</span>
						{categoriesErrorStatus !== 401 && categoriesErrorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void categoriesQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : null}

			{articlesQuery.isPending ? (
				<div className="space-y-3" data-testid="articles-loading">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-64 w-full" />
				</div>
			) : articlesQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Failed to load articles</AlertTitle>
					<AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<span>{articlesQuery.error.message}</span>
						{articlesQuery.error instanceof ArticleApiError &&
						(articlesQuery.error.status === 401 || articlesQuery.error.status === 403) ? null : (
							<Button variant="outline" onClick={() => void articlesQuery.refetch()}>
								Retry
							</Button>
						)}
					</AlertDescription>
				</Alert>
			) : (
				<DataTable
					columns={columns}
					data={items}
					isLoading={articlesQuery.isFetching}
					pageSize={pageSize}
					pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
					searchPlaceholder="Search by title or excerpt"
					searchValue={localSearch}
					onSearchChange={setLocalSearch}
					manualPagination
					pageCount={totalPages}
					pageIndex={(articlesQuery.data?.page ?? page) - 1}
					totalRows={totalItems}
					onPageChange={(index) =>
						navigateSearch({ search: (prev) => ({ ...prev, page: index + 1 }) })
					}
					onPageSizeChange={(nextSize) =>
						navigateSearch({ search: (prev) => ({ ...prev, pageSize: nextSize, page: 1 }) })
					}
					onRowClick={(article) => onEditArticle(article.id)}
					emptyMessage={
						hasActiveFilters ? 'No articles match the current filters.' : 'No articles found.'
					}
					subToolbar={
						<ArticlesToolbar
							status={searchState.status}
							categoryId={searchState.categoryId}
							archived={searchState.archived}
							categories={categories}
							onStatusChange={(status) =>
								navigateSearch({ search: (prev) => ({ ...prev, status, page: 1 }) })
							}
							onCategoryChange={(categoryId) =>
								navigateSearch({ search: (prev) => ({ ...prev, categoryId, page: 1 }) })
							}
							onArchivedChange={(archived) =>
								navigateSearch({
									search: (prev) => ({ ...prev, archived: archived || undefined, page: 1 })
								})
							}
							onReset={clearAllFilters}
						/>
					}
				/>
			)}
		</>
	);
}
