import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	articleFormSchema,
	normalizeBlocksForSubmit,
	type ArticleFormInput,
	type ArticleStatusValue,
	type EditableArticleBlock
} from '../model';
import {
	ArticleApiError,
	archiveArticleMutationOptions,
	articleKeys,
	createArticleMutationOptions,
	restoreArticleMutationOptions,
	updateArticleMutationOptions,
	type PortalArticle
} from '../queries';
import type { BlockFieldErrors } from './article-editorial-block-editors';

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

interface UseArticleFormParams {
	article?: PortalArticle;
	client: typeof defaultApiClient;
	onSaved: (article: PortalArticle) => void;
	onSessionExpired?: () => void;
}

export function useArticleForm({
	article,
	client,
	onSaved,
	onSessionExpired
}: UseArticleFormParams) {
	const queryClient = useQueryClient();
	const isEdit = Boolean(article);
	const isArchived = Boolean(article?.archivedAt);

	const [values, setValues] = useState<ArticleFormInput>(() => buildInitialValues(article));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [blockErrors, setBlockErrors] = useState<Record<number, BlockFieldErrors>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createArticleMutationOptions(client));
	const updateMutation = useMutation(updateArticleMutationOptions(client));
	const archiveMutation = useMutation(archiveArticleMutationOptions(client));
	const restoreMutation = useMutation(restoreArticleMutationOptions(client));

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

	const clearBlockErrors = () => {
		if (Object.keys(blockErrors).length > 0) {
			setBlockErrors({});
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

	return {
		values,
		fieldErrors,
		blockErrors,
		serverError,
		isEdit,
		isArchived,
		busy,
		setField,
		clearBlockErrors,
		handleSubmit,
		handleQuickStatus,
		handleArchive,
		handleRestore
	};
}
