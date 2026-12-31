import { z } from 'zod';
import { RICH_TEXT_MAX_BYTES, getUtf8ByteLength, hasVisibleText } from '@/lib/rich-text';
import type {
	ArticleCalloutBlock,
	ArticleDividerBlock,
	ArticleListBlock,
	ArticleQuoteBlock,
	ArticleTextBlock
} from './model.blocks';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

export const ARTICLE_STATUSES = ['draft', 'published'] as const;
export type ArticleStatusValue = (typeof ARTICLE_STATUSES)[number];

export const ARTICLE_STATUS_LABELS: Record<ArticleStatusValue, string> = {
	draft: 'Draft',
	published: 'Published'
};

export const EDITORIAL_BLOCK_TYPES = ['text', 'quote', 'callout', 'list', 'divider'] as const;
export type EditorialBlockType = (typeof EDITORIAL_BLOCK_TYPES)[number];

export type EditorialArticleBlock =
	| ArticleTextBlock
	| ArticleQuoteBlock
	| ArticleCalloutBlock
	| ArticleListBlock
	| ArticleDividerBlock;

export type EditableArticleBlock =
	EditorialArticleBlock | { id: string; type: string; [key: string]: unknown };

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

export function isEditorialBlock(block: EditableArticleBlock): block is EditorialArticleBlock {
	return (EDITORIAL_BLOCK_TYPES as readonly string[]).includes(block.type);
}

export function generateBlockId(prefix = 'blk'): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
	}
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEditorialBlock(type: EditorialBlockType): EditorialArticleBlock {
	const id = generateBlockId(type);
	switch (type) {
		case 'text':
			return { id, type: 'text', headingLevel: 2, paragraphs: [''] };
		case 'quote':
			return { id, type: 'quote', quote: '', speaker: '', role: '' };
		case 'callout':
			return { id, type: 'callout', tone: 'info', eyebrow: '', title: '', body: '', items: [] };
		case 'list':
			return { id, type: 'list', ordered: false, items: [{ label: '', text: '' }] };
		case 'divider':
			return { id, type: 'divider', label: '' };
	}
}

export function duplicateArticleBlock(block: EditableArticleBlock): EditableArticleBlock {
	const clone = JSON.parse(JSON.stringify(block)) as EditableArticleBlock;
	return { ...clone, id: generateBlockId(block.type) };
}

export function normalizeBlocksForSubmit(
	blocks: readonly EditableArticleBlock[]
): EditableArticleBlock[] {
	return blocks.map((block) => {
		if (!isEditorialBlock(block)) return block;
		switch (block.type) {
			case 'text': {
				const paragraphs = block.paragraphs.map((p) => p.trim()).filter(Boolean);
				return {
					id: block.id,
					type: 'text',
					...(block.indexLabel?.trim() ? { indexLabel: block.indexLabel.trim() } : {}),
					...(block.heading?.trim() ? { heading: block.heading.trim() } : {}),
					...(block.headingLevel ? { headingLevel: block.headingLevel } : {}),
					...(block.lead ? { lead: true } : {}),
					...(block.dropCap ? { dropCap: true } : {}),
					paragraphs: paragraphs.length > 0 ? paragraphs : ['']
				};
			}
			case 'quote':
				return {
					id: block.id,
					type: 'quote',
					quote: block.quote.trim(),
					speaker: block.speaker.trim(),
					role: block.role.trim(),
					...(block.institution?.trim() ? { institution: block.institution.trim() } : {})
				};
			case 'callout': {
				const items = (block.items ?? []).map((item) => item.trim()).filter(Boolean);
				return {
					id: block.id,
					type: 'callout',
					tone: block.tone,
					eyebrow: block.eyebrow.trim(),
					title: block.title.trim(),
					body: block.body.trim(),
					...(items.length > 0 ? { items } : {})
				};
			}
			case 'list': {
				const items = block.items
					.map((item) => ({
						...(item.label?.trim() ? { label: item.label.trim() } : {}),
						text: item.text.trim()
					}))
					.filter((item) => item.text.length > 0);
				return {
					id: block.id,
					type: 'list',
					...(block.title?.trim() ? { title: block.title.trim() } : {}),
					...(block.ordered ? { ordered: true } : {}),
					items: items.length > 0 ? items : [{ text: '' }]
				};
			}
			case 'divider':
				return {
					id: block.id,
					type: 'divider',
					...(block.label?.trim() ? { label: block.label.trim() } : {})
				};
		}
	});
}

function validateEditorialBlockForPublish(
	block: EditorialArticleBlock
): Array<{ field: string; message: string }> {
	const issues: Array<{ field: string; message: string }> = [];
	switch (block.type) {
		case 'text':
			if (!block.paragraphs.some((p) => p.trim().length > 0)) {
				issues.push({ field: 'paragraphs', message: 'At least one paragraph is required.' });
			}
			break;
		case 'quote':
			if (!block.quote.trim()) {
				issues.push({ field: 'quote', message: 'Quote text is required.' });
			}
			if (!block.speaker.trim()) {
				issues.push({ field: 'speaker', message: 'Speaker is required.' });
			}
			if (!block.role.trim()) {
				issues.push({ field: 'role', message: 'Role is required.' });
			}
			break;
		case 'callout':
			if (!block.eyebrow.trim()) {
				issues.push({ field: 'eyebrow', message: 'Eyebrow is required.' });
			}
			if (!block.title.trim()) {
				issues.push({ field: 'title', message: 'Callout title is required.' });
			}
			if (!block.body.trim()) {
				issues.push({ field: 'body', message: 'Callout body is required.' });
			}
			break;
		case 'list':
			if (!block.items.some((item) => item.text.trim().length > 0)) {
				issues.push({ field: 'items', message: 'At least one list item is required.' });
			} else if (block.items.some((item) => Boolean(item.label?.trim()) && !item.text.trim())) {
				issues.push({ field: 'items', message: 'List items with a label must include text.' });
			}
			break;
		case 'divider':
			break;
	}
	return issues;
}

export const articleFormSchema = z
	.object({
		title: z.string().trim().min(1, 'Title is required.'),
		slug: z.string().trim(),
		excerpt: z.string().trim(),
		body: z.string().trim(),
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
		if (getUtf8ByteLength(values.body) > RICH_TEXT_MAX_BYTES) {
			ctx.addIssue({
				code: 'custom',
				path: ['body'],
				message: 'Body must not exceed 256 KB.'
			});
		} else if (
			values.status === 'published' &&
			values.blocks.length === 0 &&
			!hasVisibleText(values.body)
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['body'],
				message: 'Body is required when publishing an article.'
			});
		}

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
