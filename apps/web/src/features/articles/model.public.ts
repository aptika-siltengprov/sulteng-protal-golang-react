import type { ArticleBlock } from './model.blocks';

export type NewsCategory = 'Semua' | 'Berita' | 'Pelatihan' | 'Pengumuman';

export interface NewsArticle {
	id: string;
	title: string;
	category: Exclude<NewsCategory, 'Semua'>;
	date: string;
	readTime: string;
	author: string;
	excerpt: string;
	body: string[];
	blocks?: ArticleBlock[];
	image?: string;
	imageAlt?: string;
	featured?: boolean;
}

export interface PolicyConsultation {
	id: string;
	code: string;
	title: string;
	agency: string;
	deadline: string;
	status: 'Dibuka' | 'Tahap Rekap';
	summary: string;
	keyQuestions: string[];
	initialCommentCount: number;
}

export interface ConsultationComment {
	id: string;
	consultationId: string;
	authorName: string;
	organization: string;
	comment: string;
	submittedAt: string;
}

export function filterNewsByCategory<T extends { category?: string }>(
	items: readonly T[],
	activeCategory: string,
	allLabel: string
): T[] {
	if (activeCategory === allLabel) {
		return [...items];
	}
	return items.filter((item) => item.category === activeCategory);
}

const DEFAULT_WORDS_PER_MINUTE = 200;
const DEFAULT_CATEGORY_LABEL = 'Berita';
const DEFAULT_PUBLISHING_UNIT = 'PPID Pemerintah Provinsi Sulawesi Tengah';

export type ReadableArticleBlock =
	| { type: 'text'; heading?: string | null; paragraphs: readonly string[] }
	| {
			type: 'quote';
			quote: string;
			speaker: string;
			role: string;
			institution?: string | null;
	  }
	| {
			type: 'callout';
			eyebrow: string;
			title: string;
			body: string;
			items?: readonly string[];
	  }
	| {
			type: 'list';
			title?: string | null;
			items: ReadonlyArray<{ label?: string | null; text: string }>;
	  }
	| { type: 'image'; image: { caption?: string | null; title?: string | null } }
	| {
			type: 'image-grid';
			title?: string | null;
			subtitle?: string | null;
			caption?: string | null;
			items: ReadonlyArray<{ caption?: string | null }>;
	  }
	| {
			type: 'image-carousel';
			title?: string | null;
			subtitle?: string | null;
			slides: ReadonlyArray<{ caption?: string | null }>;
	  }
	| {
			type: 'file';
			title?: string | null;
			subtitle?: string | null;
			files: ReadonlyArray<{ title: string; summary: string }>;
	  }
	| {
			type: 'table';
			title: string;
			subtitle?: string | null;
			columns: ReadonlyArray<{ label: string }>;
			rows: ReadonlyArray<Record<string, string>>;
			sourceNote?: string | null;
	  }
	| { type: 'video'; title: string; caption: string; transcript?: string | null }
	| { type: 'event'; title?: string | null; subtitle?: string | null }
	| { type: 'divider'; label?: string | null };

export interface PublicArticlePresentationInput {
	title: string;
	slug: string;
	publishedAt?: string | null;
	createdAt?: string;
	publishingUnit?: string | null;
	category?: { name: string } | null;
	blocks?: readonly ReadableArticleBlock[];
	body?: string | null;
}

export interface PublicArticlePresentation {
	categoryLabel: string;
	authorLabel: string;
	dateLabel: string;
	readTimeLabel: string;
}

function countWords(text?: string | null): number {
	if (!text) return 0;
	const matches = text.trim().match(/\S+/g);
	return matches ? matches.length : 0;
}

function stripHtmlTags(html: string): string {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, ' ')
		.replace(/<style[\s\S]*?<\/style>/gi, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&nbsp;|&#160;/gi, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function countBlockWords(block: ReadableArticleBlock): number {
	switch (block.type) {
		case 'text':
			return (
				countWords(block.heading) +
				block.paragraphs.reduce((total, paragraph) => total + countWords(paragraph), 0)
			);
		case 'quote':
			return (
				countWords(block.quote) +
				countWords(block.speaker) +
				countWords(block.role) +
				countWords(block.institution)
			);
		case 'callout':
			return (
				countWords(block.eyebrow) +
				countWords(block.title) +
				countWords(block.body) +
				(block.items ?? []).reduce((total, item) => total + countWords(item), 0)
			);
		case 'list':
			return (
				countWords(block.title) +
				block.items.reduce(
					(total, item) => total + countWords(item.label) + countWords(item.text),
					0
				)
			);
		case 'image':
			return countWords(block.image.caption) + countWords(block.image.title);
		case 'image-grid':
			return (
				countWords(block.title) +
				countWords(block.subtitle) +
				countWords(block.caption) +
				block.items.reduce((total, item) => total + countWords(item.caption), 0)
			);
		case 'image-carousel':
			return (
				countWords(block.title) +
				countWords(block.subtitle) +
				block.slides.reduce((total, slide) => total + countWords(slide.caption), 0)
			);
		case 'file':
			return (
				countWords(block.title) +
				countWords(block.subtitle) +
				block.files.reduce(
					(total, file) => total + countWords(file.title) + countWords(file.summary),
					0
				)
			);
		case 'table':
			return (
				countWords(block.title) +
				countWords(block.subtitle) +
				block.columns.reduce((total, col) => total + countWords(col.label), 0) +
				block.rows.reduce(
					(total, row) =>
						total + Object.values(row).reduce((sum, cell) => sum + countWords(cell), 0),
					0
				) +
				countWords(block.sourceNote)
			);
		case 'video':
			return countWords(block.title) + countWords(block.caption) + countWords(block.transcript);
		case 'event':
			return countWords(block.title) + countWords(block.subtitle);
		case 'divider':
			return countWords(block.label);
	}
}

export function computeArticleReadTime(
	article: { blocks?: readonly ReadableArticleBlock[]; body?: string | null },
	wordsPerMinute = DEFAULT_WORDS_PER_MINUTE
): string {
	const blockWordCount = (article.blocks ?? []).reduce(
		(total, block) => total + countBlockWords(block),
		0
	);
	const totalWords =
		blockWordCount > 0
			? blockWordCount
			: countWords(article.body ? stripHtmlTags(article.body) : '');
	const safeRate = wordsPerMinute > 0 ? wordsPerMinute : DEFAULT_WORDS_PER_MINUTE;
	const minutes = Math.max(1, Math.ceil(totalWords / safeRate));
	return `${minutes} menit baca`;
}

function getArticleTimestamp(article: { publishedAt?: string | null; createdAt?: string }): number {
	const raw = article.publishedAt ?? article.createdAt;
	if (!raw) return 0;
	const parsed = Date.parse(raw);
	return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortArticlesByDate<T extends { publishedAt?: string | null; createdAt?: string }>(
	articles: readonly T[]
): T[] {
	return [...articles].sort((a, b) => getArticleTimestamp(b) - getArticleTimestamp(a));
}

export function selectLeadArticle<
	T extends { featured?: boolean; publishedAt?: string | null; createdAt?: string }
>(articles: readonly T[]): T | null {
	if (articles.length === 0) return null;
	const sorted = sortArticlesByDate(articles);
	return sorted.find((article) => article.featured) ?? sorted[0] ?? null;
}

export function formatPublicArticleDate(iso?: string | null): string {
	if (!iso) return '—';
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) return '—';
	return new Intl.DateTimeFormat('id-ID', {
		timeZone: 'Asia/Makassar',
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(parsed);
}

export function derivePublicArticlePresentation(
	article: PublicArticlePresentationInput
): PublicArticlePresentation {
	return {
		categoryLabel: article.category?.name?.trim() || DEFAULT_CATEGORY_LABEL,
		authorLabel: article.publishingUnit?.trim() || DEFAULT_PUBLISHING_UNIT,
		dateLabel: formatPublicArticleDate(article.publishedAt ?? article.createdAt),
		readTimeLabel: computeArticleReadTime(article)
	};
}
