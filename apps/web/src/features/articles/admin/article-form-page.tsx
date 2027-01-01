import {
	RiArchiveLine,
	RiArrowLeftLine,
	RiErrorWarningLine,
	RiRestartLine
} from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type FormEvent } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { AssetUploadInput, FormField } from '@/components/common/forms';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { canManageArticles, type StaffMember } from '@/features/auth';
import {
	TaxonomyApiError,
	listCategoriesQueryOptions,
	listTagsQueryOptions,
	mergeTaxonomyOptions,
	type TaxonomyOptionSource
} from '@/features/taxonomy';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	ARTICLE_STATUS_LABELS,
	articleFormSchema,
	isSlugChangeWarningVisible,
	normalizeBlocksForSubmit,
	type ArticleFormInput,
	type ArticleStatusValue,
	type EditableArticleBlock
} from '../model';
import { ArticleBlockBuilder } from './article-block-builder';
import type { BlockFieldErrors } from './article-editorial-block-editors';
import { ArticleFormSidebar } from './article-form-sidebar';
import { ArticlePreviewPanel } from './article-preview-panel';
import {
	ArticleApiError,
	archiveArticleMutationOptions,
	articleKeys,
	createArticleMutationOptions,
	getArticleQueryOptions,
	restoreArticleMutationOptions,
	updateArticleMutationOptions,
	type PortalArticle
} from '../queries';

export interface ArticleFormPageProps {
	currentStaff: StaffMember;
	articleId?: string;
	client?: typeof defaultApiClient;
	onBack: () => void;
	onSaved: (article: PortalArticle) => void;
	onSessionExpired?: () => void;
}

function buildInitialValues(article?: PortalArticle): ArticleFormInput {
	return {
		title: article?.title ?? '',
		slug: article?.slug ?? '',
		excerpt: article?.excerpt ?? '',
		coverImageUrl: article?.coverImageUrl ?? '',
		coverImageAlt: article?.coverImageAlt ?? '',
		publishingUnit: article?.publishingUnit ?? '',
		featured: article?.featured ?? false,
		blocks: (article?.blocks ?? []) as EditableArticleBlock[],
		categoryId: article?.categoryId ?? '',
		tagIds: article?.tags.map((tag) => tag.id) ?? [],
		status: article?.status ?? 'draft'
	};
}

function buildArticlePayload(data: ArticleFormInput) {
	return {
		title: data.title,
		...(data.slug ? { slug: data.slug } : {}),
		excerpt: data.excerpt || null,
		coverImageUrl: data.coverImageUrl || null,
		coverImageAlt: data.coverImageAlt || null,
		publishingUnit: data.publishingUnit || null,
		featured: data.featured,
		blocks: normalizeBlocksForSubmit(data.blocks) as PortalArticle['blocks'],
		categoryId: data.categoryId || null,
		tagIds: data.tagIds
	};
}

function collectValidationErrors(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>) {
	const fieldErrors: Record<string, string> = {};
	const blockErrors: Record<number, BlockFieldErrors> = {};
	for (const issue of issues) {
		if (issue.path[0] === 'blocks' && typeof issue.path[1] === 'number') {
			const idx = issue.path[1];
			const field = String(issue.path[2] ?? 'block');
			blockErrors[idx] ??= {};
			if (!blockErrors[idx][field]) {
				blockErrors[idx][field] = issue.message;
			}
			continue;
		}
		const key = String(issue.path[0] ?? 'form');
		if (!fieldErrors[key]) {
			fieldErrors[key] = issue.message;
		}
	}
	return { fieldErrors, blockErrors };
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

	const articleBaseOptions = getArticleQueryOptions(articleId ?? '', client);
	const articleQuery = useQuery({
		...articleBaseOptions,
		enabled: allowed && isEdit,
		queryFn: async (ctx) => {
			try {
				return await articleBaseOptions.queryFn!(ctx);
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
	const tagsBaseOptions = listTagsQueryOptions({ status: 'active' }, client);
	const tagsQuery = useQuery({
		...tagsBaseOptions,
		enabled: allowed,
		queryFn: async (ctx) => {
			try {
				return await tagsBaseOptions.queryFn!(ctx);
			} catch (err) {
				if (err instanceof TaxonomyApiError && err.status === 401) {
					onSessionExpired?.();
				}
				throw err;
			}
		}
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
		const errorStatus =
			articleQuery.error instanceof ArticleApiError ? articleQuery.error.status : 0;
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Failed to load article</AlertTitle>
				<AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<span>{articleQuery.error.message}</span>
					<div className="flex items-center gap-2">
						{errorStatus !== 401 && errorStatus !== 403 && errorStatus !== 404 ? (
							<Button variant="outline" onClick={() => void articleQuery.refetch()}>
								Retry
							</Button>
						) : null}
						<Button variant="outline" onClick={onBack}>
							Back to articles
						</Button>
					</div>
				</AlertDescription>
			</Alert>
		);
	}

	const existingArticle = isEdit ? articleQuery.data : undefined;
	const formKey = isEdit && existingArticle ? existingArticle.id : 'new';
	const categoriesErrorStatus =
		categoriesQuery.error instanceof TaxonomyApiError ? categoriesQuery.error.status : 0;
	const tagsErrorStatus = tagsQuery.error instanceof TaxonomyApiError ? tagsQuery.error.status : 0;

	return (
		<>
			{categoriesQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>
						{categoriesErrorStatus === 403 ? 'Categories unavailable' : 'Unable to load categories'}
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
			{tagsQuery.isError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>
						{tagsErrorStatus === 403 ? 'Tags unavailable' : 'Unable to load tags'}
					</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>{tagsQuery.error.message}</span>
						{tagsErrorStatus !== 401 && tagsErrorStatus !== 403 ? (
							<Button variant="outline" size="sm" onClick={() => void tagsQuery.refetch()}>
								Retry
							</Button>
						) : null}
					</AlertDescription>
				</Alert>
			) : null}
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
		</>
	);
}

interface ArticleFormInnerProps {
	article?: PortalArticle;
	activeCategories: TaxonomyOptionSource[];
	activeTags: TaxonomyOptionSource[];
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
	const [blockErrors, setBlockErrors] = useState<Record<number, BlockFieldErrors>>({});
	const [serverError, setServerError] = useState<string | null>(null);
	const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');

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

	const parseFormValues = (candidate: ArticleFormInput): ArticleFormInput | null => {
		const parsed = articleFormSchema.safeParse(candidate);
		if (!parsed.success) {
			const next = collectValidationErrors(parsed.error.issues);
			setFieldErrors(next.fieldErrors);
			setBlockErrors(next.blockErrors);
			return null;
		}
		return parsed.data;
	};

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setServerError(null);
		setFieldErrors({});
		setBlockErrors({});

		const data = parseFormValues(values);
		if (!data) return;

		const payload = buildArticlePayload(data);
		try {
			if (article) {
				const saved = await updateMutation.mutateAsync({
					id: article.id,
					body: {
						...payload,
						...(isArchived ? {} : { status: data.status })
					}
				});
				invalidate();
				onSaved(saved);
			} else {
				const saved = await createMutation.mutateAsync({
					...payload,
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
		setFieldErrors({});
		setBlockErrors({});
		const data = parseFormValues({ ...values, status });
		if (!data) return;
		const payload = buildArticlePayload(data);
		try {
			const saved = await updateMutation.mutateAsync({
				id: article.id,
				body: {
					...payload,
					status
				}
			});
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

			<Tabs
				value={mobileTab}
				onValueChange={(next) => setMobileTab(next as 'edit' | 'preview')}
				className="lg:hidden"
			>
				<TabsList>
					<TabsTrigger value="edit">Edit</TabsTrigger>
					<TabsTrigger value="preview">Preview</TabsTrigger>
				</TabsList>
			</Tabs>

			<div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
				<form
					id="article-form"
					onSubmit={(e) => void handleSubmit(e)}
					className={cn('space-y-6', mobileTab === 'preview' && 'hidden lg:block')}
					noValidate
				>
					<Card>
						<CardHeader>
							<CardTitle className="text-base">Content</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<FormField
								id="article-title"
								label="Title"
								value={values.title}
								onValueChange={(value) => setField('title', value)}
								placeholder="e.g. Pengumuman Layanan Publik 2026"
								disabled={busy}
								error={fieldErrors.title}
							/>

							<FormField
								id="article-slug"
								label="Slug"
								warning={
									showSlugWarning &&
									'Changing the slug of a published article will change its public URL.'
								}
								value={values.slug}
								onValueChange={(value) => setField('slug', value)}
								placeholder="Auto-generated from title if left blank"
								disabled={busy}
								error={fieldErrors.slug}
							/>

							<FormField
								id="article-excerpt"
								label="Excerpt"
								value={values.excerpt}
								onValueChange={(value) => setField('excerpt', value)}
								placeholder="Short summary for listings and previews"
								disabled={busy}
								error={fieldErrors.excerpt}
							/>

							<AssetUploadInput
								id="article-cover-image-url"
								label="Cover image URL"
								uploadLabel="Upload cover image"
								kind="image"
								value={values.coverImageUrl}
								onValueChange={(value) => setField('coverImageUrl', value)}
								placeholder="https://example.go.id/images/cover.jpg"
								description="Upload a JPEG, PNG, or WebP (max 5 MB) or paste an external URL."
								disabled={busy}
								error={fieldErrors.coverImageUrl}
								client={client}
								onSessionExpired={onSessionExpired}
							/>

							<FormField
								id="article-cover-image-alt"
								label="Cover image alt / caption"
								value={values.coverImageAlt}
								onValueChange={(value) => setField('coverImageAlt', value)}
								placeholder="Describe the cover image for accessibility and captions"
								disabled={busy}
								error={fieldErrors.coverImageAlt}
							/>
						</CardContent>
					</Card>

					<ArticleFormSidebar
						article={article}
						values={values}
						fieldErrors={fieldErrors}
						categoryOptions={categoryOptions}
						tagOptions={tagOptions}
						busy={busy}
						isArchived={isArchived}
						onFieldChange={setField}
						onQuickStatus={(status) => void handleQuickStatus(status)}
						onArchive={() => void handleArchive()}
					/>

					<section className="space-y-4">
						<div className="space-y-1">
							<h2 className="text-base font-semibold">Article blocks</h2>
							{fieldErrors.blocks ? (
								<p role="alert" className="text-destructive text-sm">
									{fieldErrors.blocks}
								</p>
							) : null}
						</div>
						<ArticleBlockBuilder
							blocks={values.blocks}
							blockErrors={blockErrors}
							disabled={busy}
							client={client}
							onSessionExpired={onSessionExpired}
							onChange={(nextBlocks) => {
								setField('blocks', nextBlocks);
								if (Object.keys(blockErrors).length > 0) {
									setBlockErrors({});
								}
							}}
						/>
					</section>
				</form>

				<aside
					className={cn(
						'lg:sticky lg:top-4 lg:flex lg:max-h-[calc(100vh-2rem)] lg:flex-col',
						mobileTab === 'edit' && 'hidden lg:flex'
					)}
				>
					<ArticlePreviewPanel
						className="lg:max-h-[calc(100vh-2rem)]"
						values={values}
						categoryLabel={categoryOptions.find((cat) => cat.id === values.categoryId)?.name}
						tags={tagOptions
							.filter((tag) => values.tagIds.includes(tag.id))
							.map((tag) => ({ id: tag.id, name: tag.name, slug: tag.id }))}
					/>
				</aside>
			</div>
		</>
	);
}
