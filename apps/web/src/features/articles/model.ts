import { z } from 'zod';
import {
	RICH_TEXT_MAX_BYTES,
	getUtf8ByteLength,
	hasVisibleText
} from '@/components/common/rich-text/utils';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

export const ARTICLE_STATUSES = ['draft', 'published'] as const;
export type ArticleStatusValue = (typeof ARTICLE_STATUSES)[number];

export const ARTICLE_STATUS_LABELS: Record<ArticleStatusValue, string> = {
	draft: 'Draft',
	published: 'Published'
};

export interface ArticleDirectorySearch {
	page?: number;
	pageSize?: number;
	search?: string;
	status?: ArticleStatusValue;
	categoryId?: string;
	archived?: boolean;
}

function isValidHttpUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

const optionalHttpUrl = z
	.string()
	.trim()
	.refine((val) => val === '' || isValidHttpUrl(val), {
		message: 'Must be a valid http:// or https:// URL.'
	});

export const articleFormSchema = z
	.object({
		title: z.string().trim().min(1, 'Title is required.'),
		slug: z.string().trim(),
		excerpt: z.string().trim(),
		body: z.string().trim(),
		coverImageUrl: optionalHttpUrl,
		categoryId: z.string().trim(),
		tagIds: z.array(z.string()),
		status: z.enum(ARTICLE_STATUSES)
	})
	.superRefine((values, ctx) => {
		if (getUtf8ByteLength(values.body) > RICH_TEXT_MAX_BYTES) {
			ctx.addIssue({
				code: 'custom',
				path: ['body'],
				message: 'Body must not exceed 256 KB.'
			});
		} else if (values.status === 'published' && !hasVisibleText(values.body)) {
			ctx.addIssue({
				code: 'custom',
				path: ['body'],
				message: 'Body is required when publishing an article.'
			});
		}
	});

export type ArticleFormInput = z.infer<typeof articleFormSchema>;

export function isSlugChangeWarningVisible(
	currentStatus: ArticleStatusValue | undefined,
	originalSlug: string | undefined,
	draftSlug: string
): boolean {
	if (!originalSlug) return false;
	if (currentStatus !== 'published') return false;
	return draftSlug.trim() !== '' && draftSlug.trim() !== originalSlug;
}
