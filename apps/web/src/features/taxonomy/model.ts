import { z } from 'zod';

export const DEFAULT_PAGE_SIZE = 10;

export const CONTENT_TYPES = ['article', 'event'] as const;
export type ContentTypeValue = (typeof CONTENT_TYPES)[number];

export const CATEGORY_STATUS_FILTERS = ['active', 'archived', 'all'] as const;
export type CategoryStatusFilterValue = (typeof CATEGORY_STATUS_FILTERS)[number];

export const TAG_STATUS_FILTERS = ['active', 'archived', 'all'] as const;
export type TagStatusFilterValue = (typeof TAG_STATUS_FILTERS)[number];

export interface CategoryDirectorySearch {
	pageSize?: number;
	search?: string;
	contentType?: ContentTypeValue;
	status?: CategoryStatusFilterValue;
}

export interface TagDirectorySearch {
	pageSize?: number;
	search?: string;
	status?: TagStatusFilterValue;
}

export type TaxonomyActionKind = 'archive' | 'restore' | 'delete';

export const CONTENT_TYPE_LABELS: Record<ContentTypeValue, string> = {
	article: 'Article',
	event: 'Event'
};

export const CATEGORY_STATUS_LABELS: Record<'active' | 'archived', string> = {
	active: 'Active',
	archived: 'Archived'
};

export const CATEGORY_STATUS_FILTER_LABELS: Record<CategoryStatusFilterValue, string> = {
	active: 'Active',
	archived: 'Archived',
	all: 'All'
};

export const TAG_STATUS_LABELS: Record<'active' | 'archived', string> = {
	active: 'Active',
	archived: 'Archived'
};

export const TAG_STATUS_FILTER_LABELS: Record<TagStatusFilterValue, string> = {
	active: 'Active',
	archived: 'Archived',
	all: 'All'
};

export const categoryFormSchema = z.object({
	contentType: z.enum(CONTENT_TYPES),
	name: z.string().trim().min(1, 'Name is required.'),
	slug: z.string().trim().optional(),
	description: z.string().trim().optional()
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

export const tagFormSchema = z.object({
	name: z.string().trim().min(1, 'Name is required.'),
	slug: z.string().trim().optional(),
	description: z.string().trim().optional()
});

export type TagFormValues = z.infer<typeof tagFormSchema>;
