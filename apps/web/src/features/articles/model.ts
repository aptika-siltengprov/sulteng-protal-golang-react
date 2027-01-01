import { z } from 'zod';
import { RICH_TEXT_MAX_BYTES, getUtf8ByteLength, hasVisibleText } from '@/lib/rich-text';
import type {
	ArticleAttachmentFile,
	ArticleCalloutBlock,
	ArticleDividerBlock,
	ArticleEventBlock,
	ArticleFileBlock,
	ArticleImageBlock,
	ArticleImageCarouselBlock,
	ArticleImageGridBlock,
	ArticleListBlock,
	ArticleMediaImage,
	ArticleQuoteBlock,
	ArticleTableBlock,
	ArticleTableColumn,
	ArticleTextBlock,
	ArticleVideoBlock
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

export const MEDIA_BLOCK_TYPES = ['image', 'image-grid', 'image-carousel', 'video'] as const;
export type MediaBlockType = (typeof MEDIA_BLOCK_TYPES)[number];

export const DATA_BLOCK_TYPES = ['file', 'table', 'event'] as const;
export type DataBlockType = (typeof DATA_BLOCK_TYPES)[number];

export const ARTICLE_BLOCK_TYPES = [
	'text',
	'quote',
	'callout',
	'list',
	'divider',
	'image',
	'image-grid',
	'image-carousel',
	'video',
	'file',
	'table',
	'event'
] as const;
export type ArticleBlockType = (typeof ARTICLE_BLOCK_TYPES)[number];

export type EditorialArticleBlock =
	| ArticleTextBlock
	| ArticleQuoteBlock
	| ArticleCalloutBlock
	| ArticleListBlock
	| ArticleDividerBlock;

export type MediaArticleBlock =
	ArticleImageBlock | ArticleImageGridBlock | ArticleImageCarouselBlock | ArticleVideoBlock;

export type DataArticleBlock = ArticleFileBlock | ArticleTableBlock | ArticleEventBlock;

export type EditableArticleBlock =
	| EditorialArticleBlock
	| MediaArticleBlock
	| DataArticleBlock
	| { id: string; type: string; [key: string]: unknown };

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

export function isMediaBlock(block: EditableArticleBlock): block is MediaArticleBlock {
	return (MEDIA_BLOCK_TYPES as readonly string[]).includes(block.type);
}

export function isDataBlock(block: EditableArticleBlock): block is DataArticleBlock {
	return (DATA_BLOCK_TYPES as readonly string[]).includes(block.type);
}

export function createTableColumn(index = 1): ArticleTableColumn {
	return {
		key: `col_${index}`,
		label: `Column ${index}`,
		align: 'left',
		numeric: false
	};
}
export function createAttachmentFile(): ArticleAttachmentFile {
	return {
		id: generateBlockId('file-item'),
		code: '',
		title: '',
		format: 'PDF',
		sizeLabel: '',
		updatedAt: '',
		unit: '',
		summary: '',
		downloadFilename: '',
		downloadContent: ''
	};
}

export function createMediaImage(prefix = 'img'): ArticleMediaImage {
	return {
		id: generateBlockId(prefix),
		src: '',
		alt: '',
		orientation: 'landscape'
	};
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
			return { id, type: 'text', headingLevel: 2, content: '' };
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

export function createArticleBlock(type: ArticleBlockType): EditableArticleBlock {
	switch (type) {
		case 'text':
		case 'quote':
		case 'callout':
		case 'list':
		case 'divider':
			return createEditorialBlock(type);
		case 'image':
			return {
				id: generateBlockId(type),
				type: 'image',
				layout: 'standard',
				hideText: false,
				image: createMediaImage('media')
			};
		case 'image-grid':
			return {
				id: generateBlockId(type),
				type: 'image-grid',
				layout: 'auto',
				items: [createMediaImage('grid-img')]
			};
		case 'image-carousel':
			return {
				id: generateBlockId(type),
				type: 'image-carousel',
				slides: [createMediaImage('slide')]
			};
		case 'video':
			return {
				id: generateBlockId(type),
				type: 'video',
				title: '',
				caption: '',
				sourceType: 'youtube',
				url: '',
				orientation: 'landscape',
				poster: '',
				posterAlt: '',
				chapters: []
			};
		case 'file':
			return {
				id: generateBlockId(type),
				type: 'file',
				title: '',
				subtitle: '',
				files: [createAttachmentFile()]
			};
		case 'table':
			return {
				id: generateBlockId(type),
				type: 'table',
				title: '',
				columns: [createTableColumn(1)],
				rows: [{}]
			};
		case 'event':
			return {
				id: generateBlockId(type),
				type: 'event',
				title: '',
				subtitle: '',
				layout: 'featured',
				eventIds: []
			};
	}
}

function normalizeMediaImage(image: ArticleMediaImage): ArticleMediaImage {
	return {
		id: image.id,
		src: image.src.trim(),
		alt: image.alt.trim(),
		...(image.title?.trim() ? { title: image.title.trim() } : {}),
		orientation: image.orientation,
		...(image.aspectRatio ? { aspectRatio: image.aspectRatio } : {}),
		...(image.figureLabel?.trim() ? { figureLabel: image.figureLabel.trim() } : {}),
		...(image.caption?.trim() ? { caption: image.caption.trim() } : {}),
		...(image.credit?.trim() ? { credit: image.credit.trim() } : {})
	};
}

export function duplicateArticleBlock(block: EditableArticleBlock): EditableArticleBlock {
	const clone = JSON.parse(JSON.stringify(block)) as EditableArticleBlock;
	return { ...clone, id: generateBlockId(block.type) };
}

export function normalizeBlocksForSubmit(
	blocks: readonly EditableArticleBlock[]
): EditableArticleBlock[] {
	return blocks.map((block) => {
		if (isMediaBlock(block)) {
			switch (block.type) {
				case 'image':
					return {
						id: block.id,
						type: 'image',
						image: normalizeMediaImage(block.image),
						...(block.layout ? { layout: block.layout } : {}),
						...(block.hideText ? { hideText: true } : {})
					};
				case 'image-grid':
					return {
						id: block.id,
						type: 'image-grid',
						...(block.title?.trim() ? { title: block.title.trim() } : {}),
						...(block.subtitle?.trim() ? { subtitle: block.subtitle.trim() } : {}),
						...(block.caption?.trim() ? { caption: block.caption.trim() } : {}),
						...(block.layout ? { layout: block.layout } : {}),
						items: block.items.map(normalizeMediaImage)
					};
				case 'image-carousel':
					return {
						id: block.id,
						type: 'image-carousel',
						...(block.title?.trim() ? { title: block.title.trim() } : {}),
						...(block.subtitle?.trim() ? { subtitle: block.subtitle.trim() } : {}),
						slides: block.slides.map(normalizeMediaImage)
					};
				case 'video': {
					const chapters = (block.chapters ?? [])
						.map((ch) => ({ timeLabel: ch.timeLabel.trim(), title: ch.title.trim() }))
						.filter((ch) => ch.timeLabel || ch.title);
					return {
						id: block.id,
						type: 'video',
						title: block.title.trim(),
						caption: block.caption.trim(),
						sourceType: block.sourceType,
						url: block.url.trim(),
						orientation: block.orientation,
						...(block.durationLabel?.trim() ? { durationLabel: block.durationLabel.trim() } : {}),
						...(block.credit?.trim() ? { credit: block.credit.trim() } : {}),
						poster: block.poster.trim(),
						posterAlt: block.posterAlt.trim(),
						...(chapters.length > 0 ? { chapters } : {}),
						...(block.transcript?.trim() ? { transcript: block.transcript.trim() } : {})
					};
				}
			}
		}
		if (isDataBlock(block)) {
			switch (block.type) {
				case 'file':
					return {
						id: block.id,
						type: 'file',
						...(block.title?.trim() ? { title: block.title.trim() } : {}),
						...(block.subtitle?.trim() ? { subtitle: block.subtitle.trim() } : {}),
						files: block.files.map((file) => ({
							id: file.id,
							code: file.code.trim(),
							title: file.title.trim(),
							format: file.format,
							sizeLabel: file.sizeLabel.trim(),
							updatedAt: file.updatedAt.trim(),
							unit: file.unit.trim(),
							summary: file.summary.trim(),
							downloadFilename: file.downloadFilename.trim(),
							downloadContent: file.downloadContent ?? '',
							...(file.downloadUrl?.trim() ? { downloadUrl: file.downloadUrl.trim() } : {})
						}))
					};
				case 'table': {
					const columns = block.columns.map((col) => ({
						key: col.key.trim(),
						label: col.label.trim(),
						align: col.align ?? 'left',
						...(col.numeric ? { numeric: true } : {})
					}));
					const rows = block.rows.map((row) =>
						Object.fromEntries(columns.map((col) => [col.key, (row[col.key] ?? '').trim()]))
					);
					const footerRow = block.footerRow
						? Object.fromEntries(
								columns.map((col) => [col.key, (block.footerRow?.[col.key] ?? '').trim()])
							)
						: undefined;
					return {
						id: block.id,
						type: 'table',
						title: block.title.trim(),
						...(block.subtitle?.trim() ? { subtitle: block.subtitle.trim() } : {}),
						columns,
						rows,
						...(footerRow ? { footerRow } : {}),
						...(block.sourceNote?.trim() ? { sourceNote: block.sourceNote.trim() } : {}),
						...(block.downloadableCsvName?.trim()
							? { downloadableCsvName: block.downloadableCsvName.trim() }
							: {})
					};
				}
				case 'event':
					return {
						id: block.id,
						type: 'event',
						...(block.title?.trim() ? { title: block.title.trim() } : {}),
						...(block.subtitle?.trim() ? { subtitle: block.subtitle.trim() } : {}),
						...(block.layout ? { layout: block.layout } : {}),
						eventIds: block.eventIds.filter(Boolean)
					};
			}
		}
		if (!isEditorialBlock(block)) return block;
		switch (block.type) {
			case 'text': {
				return {
					id: block.id,
					type: 'text',
					...(block.indexLabel?.trim() ? { indexLabel: block.indexLabel.trim() } : {}),
					...(block.heading?.trim() ? { heading: block.heading.trim() } : {}),
					...(block.headingLevel ? { headingLevel: block.headingLevel } : {}),
					...(block.lead ? { lead: true } : {}),
					...(block.dropCap ? { dropCap: true } : {}),
					content: block.content.trim()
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
			if (getUtf8ByteLength(block.content) > RICH_TEXT_MAX_BYTES) {
				issues.push({ field: 'content', message: 'Content must not exceed 256 KB.' });
			} else if (!hasVisibleText(block.content)) {
				issues.push({ field: 'content', message: 'Content is required.' });
			}
			break;
		case 'quote':
			if (getUtf8ByteLength(block.quote) > RICH_TEXT_MAX_BYTES) {
				issues.push({ field: 'quote', message: 'Quote text must not exceed 256 KB.' });
			} else if (!hasVisibleText(block.quote)) {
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
			if (getUtf8ByteLength(block.body) > RICH_TEXT_MAX_BYTES) {
				issues.push({ field: 'body', message: 'Callout body must not exceed 256 KB.' });
			} else if (!hasVisibleText(block.body)) {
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
