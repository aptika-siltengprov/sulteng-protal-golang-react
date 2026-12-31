import { describe, expect, it } from 'vitest';
import { RICH_TEXT_MAX_BYTES } from '@/lib/rich-text';
import { articleFormSchema, normalizeBlocksForSubmit } from './model';

const baseValues = {
	title: 'Announcement',
	slug: '',
	excerpt: '',
	body: '',
	coverImageUrl: '',
	coverImageAlt: '',
	publishingUnit: '',
	featured: false,
	blocks: [],
	categoryId: '',
	tagIds: [],
	status: 'draft' as const
};

describe('articleFormSchema rich text rules', () => {
	it('allows empty or blank HTML body when saving a draft', () => {
		expect(articleFormSchema.safeParse({ ...baseValues, body: '' }).success).toBe(true);
		expect(articleFormSchema.safeParse({ ...baseValues, body: '<p><br></p>' }).success).toBe(true);
	});

	it('rejects empty or invisible HTML when publishing', () => {
		for (const body of [
			'',
			'<p></p>',
			'<p><br></p>',
			'<p>&nbsp; &#160;</p>',
			'<p>&#32;&#9;&ensp;&emsp;</p>',
			'<hr />'
		]) {
			const result = articleFormSchema.safeParse({ ...baseValues, status: 'published', body });
			expect(result.success).toBe(false);
			if (!result.success) {
				expect(result.error.issues[0]?.message).toBe(
					'Body is required when publishing an article.'
				);
			}
		}
	});

	it('accepts HTML with visible text when publishing', () => {
		const result = articleFormSchema.safeParse({
			...baseValues,
			status: 'published',
			body: '<h2>Heading</h2><p>Hello world</p>'
		});
		expect(result.success).toBe(true);
	});

	it('rejects body exceeding 256 KB UTF-8 bytes', () => {
		const oversized = `<p>${'a'.repeat(RICH_TEXT_MAX_BYTES)}</p>`;
		const result = articleFormSchema.safeParse({ ...baseValues, body: oversized });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe('Body must not exceed 256 KB.');
		}
	});

	it('mentions /uploads/ in coverImageUrl validation error', () => {
		const result = articleFormSchema.safeParse({
			...baseValues,
			coverImageUrl: 'not-a-url'
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe(
				'Must be a valid http://, https://, or /uploads/ URL.'
			);
		}
	});

	it('rejects list items with a label and empty text when publishing, and drops them on normalize', () => {
		const listBlock = {
			id: 'list-1',
			type: 'list' as const,
			items: [
				{ label: 'KTP', text: 'Fotokopi KTP' },
				{ label: 'KK', text: '   ' }
			]
		};
		const result = articleFormSchema.safeParse({
			...baseValues,
			status: 'published',
			blocks: [listBlock]
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe('List items with a label must include text.');
		}

		const normalized = normalizeBlocksForSubmit([listBlock]);
		expect(normalized).toEqual([
			{
				id: 'list-1',
				type: 'list',
				items: [{ label: 'KTP', text: 'Fotokopi KTP' }]
			}
		]);
	});
});
