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
