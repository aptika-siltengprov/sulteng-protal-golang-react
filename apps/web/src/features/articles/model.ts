import { z } from 'zod';
import { RICH_TEXT_MAX_BYTES, getUtf8ByteLength } from '@/lib/rich-text';
import {
	isEditorialBlock,
	isMediaBlock,
	validateEditorialBlockForPublish,
	type EditableArticleBlock
} from './model.blocks-form';

export {
	ARTICLE_BLOCK_TYPES,
	DATA_BLOCK_TYPES,
	EDITORIAL_BLOCK_TYPES,
	MEDIA_BLOCK_TYPES,
	createArticleBlock,
	createAttachmentFile,
	createEditorialBlock,
	createMediaImage,
	createTableColumn,
	duplicateArticleBlock,
	generateBlockId,
	isDataBlock,
	isEditorialBlock,
	isMediaBlock,
	normalizeBlocksForSubmit,
	type ArticleBlockType,
	type DataArticleBlock,
	type DataBlockType,
	type EditableArticleBlock,
	type EditorialArticleBlock,
	type EditorialBlockType,
	type MediaArticleBlock,
	type MediaBlockType
} from './model.blocks-form';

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

function isValidAssetUrl(value: string): boolean {
	if (value.startsWith('/uploads/') && !value.includes('..')) {
		return true;
	}
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

const optionalAssetUrl = z
	.string()
	.trim()
	.refine((val) => val === '' || isValidAssetUrl(val), {
		message: 'Must be a valid http://, https://, or /uploads/ URL.'
	});

const articleBlockSchema = z.custom<EditableArticleBlock>(
	(val) => typeof val === 'object' && val !== null && 'id' in val && 'type' in val
);

export const articleFormSchema = z
	.object({
		title: z.string().trim().min(1, 'Title is required.'),
		slug: z.string().trim(),
		excerpt: z.string().trim(),
		coverImageUrl: optionalAssetUrl,
		coverImageAlt: z.string().trim(),
		publishingUnit: z.string().trim(),
		featured: z.boolean(),
		blocks: z.array(articleBlockSchema),
		categoryId: z.string().trim(),
		tagIds: z.array(z.string()),
		status: z.enum(ARTICLE_STATUSES)
	})
	.superRefine((values, ctx) => {
		if (values.status === 'published' && values.blocks.length === 0) {
			ctx.addIssue({
				code: 'custom',
				path: ['blocks'],
				message: 'At least one article block is required when publishing an article.'
			});
		}

		values.blocks.forEach((block, index) => {
			if (isEditorialBlock(block) && block.type === 'text') {
				if (getUtf8ByteLength(block.content) > RICH_TEXT_MAX_BYTES) {
					ctx.addIssue({
						code: 'custom',
						path: ['blocks', index, 'content'],
						message: 'Content must not exceed 256 KB.'
					});
				}
			} else if (isEditorialBlock(block) && block.type === 'quote') {
				if (getUtf8ByteLength(block.quote) > RICH_TEXT_MAX_BYTES) {
					ctx.addIssue({
						code: 'custom',
						path: ['blocks', index, 'quote'],
						message: 'Quote text must not exceed 256 KB.'
					});
				}
			} else if (isEditorialBlock(block) && block.type === 'callout') {
				if (getUtf8ByteLength(block.body) > RICH_TEXT_MAX_BYTES) {
					ctx.addIssue({
						code: 'custom',
						path: ['blocks', index, 'body'],
						message: 'Callout body must not exceed 256 KB.'
					});
				}
			} else if (isMediaBlock(block) && block.type === 'video' && block.transcript) {
				if (getUtf8ByteLength(block.transcript) > RICH_TEXT_MAX_BYTES) {
					ctx.addIssue({
						code: 'custom',
						path: ['blocks', index, 'transcript'],
						message: 'Transcript must not exceed 256 KB.'
					});
				}
			}
		});

		if (values.status === 'published') {
			values.blocks.forEach((block, index) => {
				if (!isEditorialBlock(block)) return;
				for (const issue of validateEditorialBlockForPublish(block)) {
					ctx.addIssue({
						code: 'custom',
						path: ['blocks', index, issue.field],
						message: issue.message
					});
				}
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
