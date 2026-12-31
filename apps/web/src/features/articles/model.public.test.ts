import { describe, expect, it } from 'vitest';
import type { ArticleBlock } from './model.blocks';
import {
	computeArticleReadTime,
	derivePublicArticlePresentation,
	formatPublicArticleDate,
	selectLeadArticle,
	sortArticlesByDate
} from './model.public';

function words(count: number): string {
	return Array.from({ length: count }, (_, idx) => `kata${idx + 1}`).join(' ');
}

describe('computeArticleReadTime', () => {
	it('returns 1 menit baca for empty blocks and empty legacy body', () => {
		expect(computeArticleReadTime({ blocks: [], body: null })).toBe('1 menit baca');
		expect(computeArticleReadTime({ blocks: [], body: '<p>   <br /></p>' })).toBe('1 menit baca');
	});

	it('counts words across editorial and structured Article Block types', () => {
		const blocks: ArticleBlock[] = [
			{
				id: 'b-text',
				type: 'text',
				heading: words(10),
				paragraphs: [words(120)]
			},
			{
				id: 'b-quote',
				type: 'quote',
				quote: words(30),
				speaker: 'Budi Santoso',
				role: 'Kepala Dinas'
			},
			{
				id: 'b-callout',
				type: 'callout',
				tone: 'info',
				eyebrow: 'Info',
				title: words(5),
				body: words(25),
				items: [words(10)]
			},
			{
				id: 'b-list',
				type: 'list',
				title: words(5),
				items: [{ label: 'Syarat', text: words(15) }]
			}
		];
		expect(computeArticleReadTime({ blocks, body: null })).toBe('2 menit baca');
	});

	it('counts words in media captions, file summaries, table cells, video transcripts, and event headers', () => {
		const blocks: ArticleBlock[] = [
			{
				id: 'b-img',
				type: 'image',
				image: {
					id: 'img-1',
					src: '/uploads/a.jpg',
					alt: 'alt text ignored',
					orientation: 'landscape',
					caption: words(50)
				}
			},
			{
				id: 'b-grid',
				type: 'image-grid',
				title: words(10),
				items: [
					{
						id: 'img-2',
						src: '/uploads/b.jpg',
						alt: 'alt',
						orientation: 'landscape',
						caption: words(40)
					}
				]
			},
			{
				id: 'b-carousel',
				type: 'image-carousel',
				slides: [
					{
						id: 'img-3',
						src: '/uploads/c.jpg',
						alt: 'alt',
						orientation: 'landscape',
						caption: words(40)
					}
				]
			},
			{
				id: 'b-file',
				type: 'file',
				title: words(5),
				files: [
					{
						id: 'f-1',
						code: 'DOC-1',
						title: words(5),
						format: 'PDF',
						sizeLabel: '1 MB',
						updatedAt: '2026-12-20',
						unit: 'PPID',
						summary: words(30),
						downloadFilename: 'a.pdf',
						downloadContent: ''
					}
				]
			},
			{
				id: 'b-table',
				type: 'table',
				title: words(10),
				columns: [{ key: 'col', label: words(5) }],
				rows: [{ col: words(35) }],
				sourceNote: words(10)
			},
			{
				id: 'b-video',
				type: 'video',
				title: words(5),
				caption: words(15),
				transcript: words(180),
				sourceType: 'youtube',
				url: 'https://www.youtube.com/watch?v=abcdef',
				orientation: 'landscape',
				poster: '/uploads/p.jpg',
				posterAlt: 'poster'
			},
			{
				id: 'b-event',
				type: 'event',
				title: words(5),
				subtitle: words(5),
				eventIds: ['ev-1']
			},
			{
				id: 'b-divider',
				type: 'divider',
				label: 'Bagian Dua'
			}
		];
		expect(computeArticleReadTime({ blocks, body: null })).toBe('3 menit baca');
	});

	it('falls back to legacy HTML body word count when blocks are empty', () => {
		const html = `<h2>${words(10)}</h2><p>${words(220)}</p><script>ignored()</script>`;
		expect(computeArticleReadTime({ blocks: [], body: html })).toBe('2 menit baca');
	});

	it('prefers blocks over legacy HTML body when blocks contain text', () => {
		const blocks: ArticleBlock[] = [{ id: 't1', type: 'text', paragraphs: [words(20)] }];
		expect(computeArticleReadTime({ blocks, body: `<p>${words(600)}</p>` })).toBe('1 menit baca');
	});
});

describe('sortArticlesByDate', () => {
	it('sorts articles descending by publishedAt without mutating the input array', () => {
		const items = [
			{ id: 'oldest', publishedAt: '2026-12-01T00:00:00Z' },
			{ id: 'newest', publishedAt: '2026-12-20T00:00:00Z' },
			{ id: 'middle', publishedAt: '2026-12-10T00:00:00Z' }
		];
		expect(sortArticlesByDate(items).map((item) => item.id)).toEqual([
			'newest',
			'middle',
			'oldest'
		]);
		expect(items.map((item) => item.id)).toEqual(['oldest', 'newest', 'middle']);
	});

	it('handles missing or invalid dates safely and falls back to createdAt', () => {
		const items = [
			{ id: 'invalid', publishedAt: 'not-a-date', createdAt: '2026-12-30T00:00:00Z' },
			{ id: 'missing-both' },
			{ id: 'created-only', publishedAt: null, createdAt: '2026-12-15T00:00:00Z' },
			{ id: 'published', publishedAt: '2026-12-20T00:00:00Z' }
		];
		expect(sortArticlesByDate(items).map((item) => item.id)).toEqual([
			'published',
			'created-only',
			'invalid',
			'missing-both'
		]);
	});
});

describe('selectLeadArticle', () => {
	it('returns null when list is empty', () => {
		expect(selectLeadArticle([])).toBeNull();
	});

	it('selects the newest featured article when one or more are featured', () => {
		const items = [
			{ id: 'newest-regular', featured: false, publishedAt: '2026-12-30T00:00:00Z' },
			{ id: 'older-featured', featured: true, publishedAt: '2026-12-20T00:00:00Z' },
			{ id: 'newer-featured', featured: true, publishedAt: '2026-12-28T00:00:00Z' }
		];
		expect(selectLeadArticle(items)?.id).toBe('newer-featured');
	});

	it('falls back to the newest article when none are featured', () => {
		const items = [
			{ id: 'older', featured: false, publishedAt: '2026-12-10T00:00:00Z' },
			{ id: 'newest', featured: false, publishedAt: '2026-12-25T00:00:00Z' }
		];
		expect(selectLeadArticle(items)?.id).toBe('newest');
	});
});

describe('formatPublicArticleDate', () => {
	it('formats ISO date in Indonesian short format', () => {
		expect(formatPublicArticleDate('2026-12-25T02:00:00Z')).toMatch(/25.*Des.*2026/);
	});

	it('returns dash for empty or invalid dates', () => {
		expect(formatPublicArticleDate(null)).toBe('—');
		expect(formatPublicArticleDate('invalid')).toBe('—');
	});
});

describe('derivePublicArticlePresentation', () => {
	it('derives display labels with sensible defaults for optional metadata', () => {
		const result = derivePublicArticlePresentation({
			title: 'Siaran Pers',
			slug: 'siaran-pers',
			publishedAt: '2026-12-25T02:00:00Z',
			createdAt: '2026-12-24T02:00:00Z',
			publishingUnit: null,
			category: undefined,
			blocks: [{ type: 'text', paragraphs: [words(210)] }],
			body: null
		});
		expect(result.categoryLabel).toBe('Berita');
		expect(result.authorLabel).toBe('PPID Pemerintah Provinsi Sulawesi Tengah');
		expect(result.readTimeLabel).toBe('2 menit baca');
		expect(result.dateLabel).toMatch(/25.*Des.*2026/);
	});
});
