import {
	RiAlertLine,
	RiArchiveLine,
	RiArrowLeftLine,
	RiDraftLine,
	RiErrorWarningLine,
	RiGlobalLine,
	RiRestartLine
} from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useMemo, useState, type FormEvent } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { canManageArticles, type StaffMember } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	ARTICLE_STATUSES,
	ARTICLE_STATUS_LABELS,
	articleFormSchema,
	isSlugChangeWarningVisible,
	type ArticleFormInput,
	type ArticleStatusValue
} from './model';
import {
	ArticleApiError,
	archiveArticleMutationOptions,
	articleKeys,
	createArticleMutationOptions,
	getArticleQueryOptions,
	listActiveArticleCategoriesQueryOptions,
	listActiveTagsQueryOptions,
	restoreArticleMutationOptions,
	updateArticleMutationOptions,
	type PortalArticle
} from './queries';

export interface ArticleFormPageProps {
	currentStaff: StaffMember;
	articleId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (article: PortalArticle) => void;
	onSessionExpired?: () => void;
}

const NONE_CATEGORY_VALUE = '__none__';

const textareaClassName =
	'border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-40 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:opacity-50';

interface TaxonomyOption {
	id: string;
	name: string;
	archived: boolean;
}

function mergeTaxonomyOptions(
	active: Array<{ id: string; name: string; status: 'active' | 'archived' }>,
	attached: Array<{ id: string; name: string; status: 'active' | 'archived' }>
): TaxonomyOption[] {
	const map = new Map<string, TaxonomyOption>();
	for (const item of active) {
		map.set(item.id, { id: item.id, name: item.name, archived: item.status === 'archived' });
	}
	for (const item of attached) {
		if (!map.has(item.id)) {
			map.set(item.id, { id: item.id, name: item.name, archived: item.status === 'archived' });
		}
	}
	return Array.from(map.values());
}

function buildInitialValues(article?: PortalArticle): ArticleFormInput {
	return {
		title: article?.title ?? '',
		slug: article?.slug ?? '',
		excerpt: article?.excerpt ?? '',
		body: article?.body ?? '',
		coverImageUrl: article?.coverImageUrl ?? '',
		categoryId: article?.categoryId ?? '',
		tagIds: article?.tags.map((tag) => tag.id) ?? [],
		status: article?.status ?? 'draft'
	};
}

function formatTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}

export function ArticleFormPage({
	currentStaff,
	articleId,
	client = defaultApiClient,
	onBack,
	onSaved,
	onSessionExpired
}: ArticleFormPageProps) {
	const allowed = canManageArticles(currentStaff.roles);
	const isEdit = Boolean(articleId);

	const articleQuery = useQuery({
		...getArticleQueryOptions(articleId ?? '', client),
		enabled: allowed && isEdit
	});
	const categoriesQuery = useQuery({
		...listActiveArticleCategoriesQueryOptions(client),
		enabled: allowed
	});
	const tagsQuery = useQuery({
		...listActiveTagsQueryOptions(client),
		enabled: allowed
	});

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

	if (isEdit && articleQuery.isPending) {
		return (
			<div className="space-y-4">
				<Skeleton className="h-10 w-64" />
				<Skeleton className="h-96 w-full" />
			</div>
		);
	}

	if (isEdit && articleQuery.isError) {
		if (articleQuery.error instanceof ArticleApiError && articleQuery.error.status === 401) {
			onSessionExpired?.();
		}
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Failed to load article</AlertTitle>
				<AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<span>{articleQuery.error.message}</span>
					<Button variant="outline" onClick={onBack}>
						Back to articles
					</Button>
				</AlertDescription>
			</Alert>
		);
	}

	const existingArticle = isEdit ? articleQuery.data : undefined;
	const formKey = existingArticle ? `${existingArticle.id}:${existingArticle.updatedAt}` : 'new';

	return (
		<ArticleFormInner
			key={formKey}
			article={existingArticle}
			activeCategories={categoriesQuery.data?.items ?? []}
			activeTags={tagsQuery.data?.items ?? []}
			client={client}
			onBack={onBack}
			onSaved={onSaved}
			onSessionExpired={onSessionExpired}
		/>
	);
}

interface ArticleFormInnerProps {
	article?: PortalArticle;
	activeCategories: Array<{ id: string; name: string; status: 'active' | 'archived' }>;
	activeTags: Array<{ id: string; name: string; status: 'active' | 'archived' }>;
	client: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (article: PortalArticle) => void;
	onSessionExpired?: () => void;
}

function ArticleFormInner({
	article,
	activeCategories,
	activeTags,
	client,
	onBack,
	onSaved,
	onSessionExpired
}: ArticleFormInnerProps) {
	const queryClient = useQueryClient();
	const isEdit = Boolean(article);
	const isArchived = Boolean(article?.archivedAt);

	const [values, setValues] = useState<ArticleFormInput>(() => buildInitialValues(article));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createArticleMutationOptions(client));
	const updateMutation = useMutation(updateArticleMutationOptions(client));
	const archiveMutation = useMutation(archiveArticleMutationOptions(client));
	const restoreMutation = useMutation(restoreArticleMutationOptions(client));

	const categoryOptions = useMemo(
		() => mergeTaxonomyOptions(activeCategories, article?.category ? [article.category] : []),
		[activeCategories, article]
	);
	const tagOptions = useMemo(
		() => mergeTaxonomyOptions(activeTags, article?.tags ?? []),
		[activeTags, article]
	);

	const showSlugWarning = isSlugChangeWarningVisible(article?.status, article?.slug, values.slug);

	const setField = <K extends keyof ArticleFormInput>(key: K, next: ArticleFormInput[K]) => {
		setValues((prev) => ({ ...prev, [key]: next }));
		if (fieldErrors[key]) {
			setFieldErrors((prev) => {
				const copy = { ...prev };
				delete copy[key];
				return copy;
			});
		}
	};

	const toggleTag = (tagId: string) => {
		setValues((prev) => {
			const exists = prev.tagIds.includes(tagId);
			return {
				...prev,
				tagIds: exists ? prev.tagIds.filter((id) => id !== tagId) : [...prev.tagIds, tagId]
			};
		});
	};

	const handleApiError = (error: unknown) => {
		if (error instanceof ArticleApiError && error.status === 401) {
			onSessionExpired?.();
			return;
		}
		setServerError(error instanceof Error ? error.message : 'Unable to save article.');
	};

	const invalidate = () => {
		void queryClient.invalidateQueries({ queryKey: articleKeys.all });
	};

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setServerError(null);
		setFieldErrors({});

		const parsed = articleFormSchema.safeParse(values);
		if (!parsed.success) {
			const nextErrors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? 'form');
				if (!nextErrors[key]) nextErrors[key] = issue.message;
			}
			setFieldErrors(nextErrors);
			return;
		}

		const data = parsed.data;
		try {
			if (article) {
				const saved = await updateMutation.mutateAsync({
					id: article.id,
					body: {
						title: data.title,
						...(data.slug ? { slug: data.slug } : {}),
						excerpt: data.excerpt || null,
						body: data.body || null,
						coverImageUrl: data.coverImageUrl || null,
						categoryId: data.categoryId || null,
						tagIds: data.tagIds,
						...(isArchived ? {} : { status: data.status })
					}
				});
				invalidate();
				onSaved(saved);
			} else {
				const saved = await createMutation.mutateAsync({
					title: data.title,
					...(data.slug ? { slug: data.slug } : {}),
					excerpt: data.excerpt || null,
					body: data.body || null,
					coverImageUrl: data.coverImageUrl || null,
					categoryId: data.categoryId || null,
					tagIds: data.tagIds,
					status: data.status
				});
				invalidate();
				onSaved(saved);
			}
		} catch (error) {
			handleApiError(error);
		}
	};

	const handleQuickStatus = async (status: ArticleStatusValue) => {
		if (!article) return;
		setServerError(null);
		try {
			const saved = await updateMutation.mutateAsync({ id: article.id, body: { status } });
			invalidate();
			onSaved(saved);
		} catch (error) {
			handleApiError(error);
		}
	};

	const handleArchive = async () => {
		if (!article) return;
		setServerError(null);
		try {
			const saved = await archiveMutation.mutateAsync(article.id);
			invalidate();
			onSaved(saved);
		} catch (error) {
			handleApiError(error);
		}
	};

	const handleRestore = async () => {
		if (!article) return;
		setServerError(null);
		try {
			const saved = await restoreMutation.mutateAsync(article.id);
			invalidate();
			onSaved(saved);
		} catch (error) {
			handleApiError(error);
		}
	};

	const busy =
		createMutation.isPending ||
		updateMutation.isPending ||
		archiveMutation.isPending ||
		restoreMutation.isPending;

	return (
		<>
			<HeaderActions>
				<Button variant="secondary" onClick={onBack} disabled={busy}>
					<RiArrowLeftLine />
					Back to articles
				</Button>
				<Button type="submit" form="article-form" disabled={busy}>
					{isEdit ? 'Save changes' : 'Create article'}
				</Button>
			</HeaderActions>

			{isArchived ? (
				<Alert>
					<RiArchiveLine />
					<AlertTitle>Archived article</AlertTitle>
					<AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<span>
							This article is archived with status{' '}
							<strong>{ARTICLE_STATUS_LABELS[article!.status]}</strong>. Restore it before changing
							its status.
						</span>
						<Button variant="outline" onClick={() => void handleRestore()} disabled={busy}>
							<RiRestartLine />
							Restore article
						</Button>
					</AlertDescription>
				</Alert>
			) : null}

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Unable to save article</AlertTitle>
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			<form
				id="article-form"
				onSubmit={(e) => void handleSubmit(e)}
				className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
				noValidate
			>
				<div className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="text-base">Content</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="article-title">Title</Label>
								<Input
									id="article-title"
									value={values.title}
									onChange={(e) => setField('title', e.target.value)}
									placeholder="e.g. Pengumuman Layanan Publik 2026"
									disabled={busy}
									aria-invalid={Boolean(fieldErrors.title)}
								/>
								{fieldErrors.title ? (
									<p className="text-destructive text-xs">{fieldErrors.title}</p>
								) : null}
							</div>

							<div className="space-y-2">
								<Label htmlFor="article-slug">Slug</Label>
								<Input
									id="article-slug"
									value={values.slug}
									onChange={(e) => setField('slug', e.target.value)}
									placeholder="Auto-generated from title if left blank"
									disabled={busy}
									aria-invalid={Boolean(fieldErrors.slug)}
								/>
								{showSlugWarning ? (
									<p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
										<RiAlertLine className="size-3.5 shrink-0" />
										Changing the slug of a published article will change its public URL.
									</p>
								) : null}
								{fieldErrors.slug ? (
									<p className="text-destructive text-xs">{fieldErrors.slug}</p>
								) : null}
							</div>

							<div className="space-y-2">
								<Label htmlFor="article-excerpt">Excerpt</Label>
								<Input
									id="article-excerpt"
									value={values.excerpt}
									onChange={(e) => setField('excerpt', e.target.value)}
									placeholder="Short summary for listings and previews"
									disabled={busy}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="article-body">Body</Label>
								<textarea
									id="article-body"
									className={textareaClassName}
									value={values.body}
									onChange={(e) => setField('body', e.target.value)}
									placeholder="Write article content in plain text or Markdown..."
									disabled={busy}
									aria-invalid={Boolean(fieldErrors.body)}
								/>
								{fieldErrors.body ? (
									<p className="text-destructive text-xs">{fieldErrors.body}</p>
								) : null}
							</div>

							<div className="space-y-2">
								<Label htmlFor="article-cover-image-url">Cover image URL</Label>
								<Input
									id="article-cover-image-url"
									value={values.coverImageUrl}
									onChange={(e) => setField('coverImageUrl', e.target.value)}
									placeholder="https://example.go.id/images/cover.jpg"
									disabled={busy}
									aria-invalid={Boolean(fieldErrors.coverImageUrl)}
								/>
								{fieldErrors.coverImageUrl ? (
									<p className="text-destructive text-xs">{fieldErrors.coverImageUrl}</p>
								) : null}
							</div>
						</CardContent>
					</Card>
				</div>

				<div className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="text-base">Publication</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="article-status">Status</Label>
								<Select
									value={values.status}
									onValueChange={(next) => {
										if (next) setField('status', next as ArticleStatusValue);
									}}
									disabled={busy || isArchived}
								>
									<SelectTrigger id="article-status" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{ARTICLE_STATUSES.map((status) => (
											<SelectItem key={status} value={status}>
												{ARTICLE_STATUS_LABELS[status]}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{article ? (
								<div className="text-muted-foreground space-y-1 text-xs">
									<div>Created: {formatTimestamp(article.createdAt)}</div>
									<div>Updated: {formatTimestamp(article.updatedAt)}</div>
									<div>Published: {formatTimestamp(article.publishedAt)}</div>
									{article.archivedAt ? (
										<div>Archived: {formatTimestamp(article.archivedAt)}</div>
									) : null}
								</div>
							) : null}

							{article && !isArchived ? (
								<div className="flex flex-wrap gap-2 pt-2">
									{article.status !== 'published' ? (
										<Button
											type="button"
											variant="secondary"
											onClick={() => void handleQuickStatus('published')}
											disabled={busy}
										>
											<RiGlobalLine />
											Publish
										</Button>
									) : (
										<Button
											type="button"
											variant="secondary"
											onClick={() => void handleQuickStatus('draft')}
											disabled={busy}
										>
											<RiDraftLine />
											Set draft
										</Button>
									)}
									<Button
										type="button"
										variant="outline"
										onClick={() => void handleArchive()}
										disabled={busy}
									>
										<RiArchiveLine />
										Archive
									</Button>
								</div>
							) : null}
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="text-base">Taxonomy</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="article-category">Category</Label>
								<Select
									value={values.categoryId || NONE_CATEGORY_VALUE}
									onValueChange={(next) =>
										setField('categoryId', !next || next === NONE_CATEGORY_VALUE ? '' : next)
									}
									disabled={busy}
								>
									<SelectTrigger id="article-category" className="w-full">
										<SelectValue placeholder="No category" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={NONE_CATEGORY_VALUE}>No category</SelectItem>
										{categoryOptions.map((cat) => (
											<SelectItem key={cat.id} value={cat.id}>
												{cat.name}
												{cat.archived ? ' (Archived)' : ''}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<Label>Tags</Label>
								{tagOptions.length === 0 ? (
									<p className="text-muted-foreground text-xs">No active tags available.</p>
								) : (
									<div className="space-y-2">
										{tagOptions.map((tag) => {
											const checked = values.tagIds.includes(tag.id);
											return (
												<label
													key={tag.id}
													className="flex cursor-pointer items-center gap-2 text-sm"
												>
													<Checkbox
														checked={checked}
														onCheckedChange={() => toggleTag(tag.id)}
														disabled={busy}
													/>
													<span>{tag.name}</span>
													{tag.archived ? <Badge variant="outline">Archived</Badge> : null}
												</label>
											);
										})}
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			</form>
		</>
	);
}
