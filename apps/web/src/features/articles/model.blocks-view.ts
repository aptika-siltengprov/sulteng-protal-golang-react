import { generateCsvContent } from '@/lib/csv';
import type {
	ArticleBlock,
	ArticleImageBlock,
	ArticleMediaImage,
	ArticleTableBlock,
	ImageAspectRatio,
	ImageGridLayout,
	MediaOrientation,
	VideoSourceType
} from './model.blocks';

export interface ParsedVideoEmbed {
	provider: 'youtube' | 'vimeo' | 'embed' | 'native';
	videoId: string | null;
	embedUrl: string | null;
	watchUrl: string | null;
	isShorts: boolean;
	isPortraitRecommended: boolean;
	isValid: boolean;
	providerLabel: string;
}

export interface ArticleOutlineItem {
	id: string;
	label: string;
	indexLabel?: string;
	blockType: ArticleBlock['type'];
}

export interface ArticleBlockStats {
	total: number;
	textCount: number;
	imageCount: number;
	videoCount: number;
	tableCount: number;
	fileCount: number;
	eventCount: number;
}

export function resolveArticleSlugFromPath(rawPath: string): string | null {
	const withoutQuery = rawPath.split('?')[0]?.split('#')[0] ?? '';
	const normalized = withoutQuery.trim().replace(/\/+$/, '');
	const match = /^\/berita\/([^/]+)$/i.exec(normalized);
	if (!match?.[1]) return null;
	try {
		return decodeURIComponent(match[1]).trim() || null;
	} catch {
		return match[1].trim() || null;
	}
}

export function extractYouTubeInfo(rawUrl: string): { videoId: string; isShorts: boolean } | null {
	const trimmed = rawUrl.trim();
	if (!trimmed) return null;

	let parsed: URL;
	try {
		parsed = new URL(trimmed);
	} catch {
		return null;
	}

	const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
	const pathParts = parsed.pathname.split('/').filter(Boolean);

	if (host === 'youtu.be' && pathParts[0]) {
		const id = pathParts[0];
		return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? { videoId: id, isShorts: false } : null;
	}

	if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
		if (pathParts[0] === 'shorts' && pathParts[1]) {
			const id = pathParts[1];
			return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? { videoId: id, isShorts: true } : null;
		}
		if ((pathParts[0] === 'embed' || pathParts[0] === 'live') && pathParts[1]) {
			const id = pathParts[1];
			return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? { videoId: id, isShorts: false } : null;
		}
		const vParam = parsed.searchParams.get('v');
		if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
			return { videoId: vParam, isShorts: false };
		}
	}

	return null;
}

export function extractVimeoId(rawUrl: string): string | null {
	const trimmed = rawUrl.trim();
	if (!trimmed) return null;
	let parsed: URL;
	try {
		parsed = new URL(trimmed);
	} catch {
		return null;
	}
	const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
	if (host !== 'vimeo.com' && host !== 'player.vimeo.com') {
		return null;
	}
	const parts = parsed.pathname.split('/').filter(Boolean);
	const candidate = parts[parts.length - 1];
	return candidate && /^\d{5,15}$/.test(candidate) ? candidate : null;
}

export function parseVideoEmbed(
	sourceType: VideoSourceType,
	rawUrl: string,
	orientation: 'landscape' | 'portrait'
): ParsedVideoEmbed {
	const trimmed = rawUrl.trim();

	if (sourceType === 'native') {
		const isDirectVideo = /^https?:\/\/.+\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed);
		return {
			provider: 'native',
			videoId: null,
			embedUrl: isDirectVideo ? trimmed : null,
			watchUrl: isDirectVideo ? trimmed : null,
			isShorts: false,
			isPortraitRecommended: orientation === 'portrait',
			isValid: true,
			providerLabel: orientation === 'portrait' ? 'Video Vertikal 9:16' : 'Video Dokumenter 16:9'
		};
	}

	const yt = extractYouTubeInfo(trimmed);
	if (yt) {
		return {
			provider: 'youtube',
			videoId: yt.videoId,
			embedUrl: `https://www.youtube-nocookie.com/embed/${yt.videoId}?rel=0&modestbranding=1`,
			watchUrl: yt.isShorts
				? `https://www.youtube.com/shorts/${yt.videoId}`
				: `https://www.youtube.com/watch?v=${yt.videoId}`,
			isShorts: yt.isShorts,
			isPortraitRecommended: yt.isShorts || orientation === 'portrait',
			isValid: true,
			providerLabel: yt.isShorts ? 'YouTube Shorts · 9:16' : 'Embed YouTube · 16:9'
		};
	}

	const vimeoId = extractVimeoId(trimmed);
	if (vimeoId) {
		return {
			provider: 'vimeo',
			videoId: vimeoId,
			embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
			watchUrl: `https://vimeo.com/${vimeoId}`,
			isShorts: false,
			isPortraitRecommended: orientation === 'portrait',
			isValid: true,
			providerLabel: orientation === 'portrait' ? 'Embed Vimeo · 9:16' : 'Embed Vimeo · 16:9'
		};
	}

	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol === 'https:') {
			return {
				provider: 'embed',
				videoId: null,
				embedUrl: parsed.toString(),
				watchUrl: parsed.toString(),
				isShorts: false,
				isPortraitRecommended: orientation === 'portrait',
				isValid: true,
				providerLabel: orientation === 'portrait' ? 'Embed Video · 9:16' : 'Embed Video · 16:9'
			};
		}
	} catch {
		// Fall through to invalid state
	}

	return {
		provider: 'embed',
		videoId: null,
		embedUrl: null,
		watchUrl: null,
		isShorts: false,
		isPortraitRecommended: orientation === 'portrait',
		isValid: false,
		providerLabel: 'Video'
	};
}

export function extractArticleOutline(blocks: readonly ArticleBlock[]): ArticleOutlineItem[] {
	const outline: ArticleOutlineItem[] = [];
	for (const block of blocks) {
		if (block.type === 'text' && block.heading) {
			outline.push({
				id: block.id,
				label: block.heading,
				indexLabel: block.indexLabel,
				blockType: block.type
			});
		} else if (block.type === 'table' && block.title) {
			outline.push({
				id: block.id,
				label: block.title,
				blockType: block.type
			});
		} else if (block.type === 'file' && block.title) {
			outline.push({
				id: block.id,
				label: block.title,
				blockType: block.type
			});
		} else if (block.type === 'event' && block.title) {
			outline.push({
				id: block.id,
				label: block.title,
				blockType: block.type
			});
		}
	}
	return outline;
}

export function collectArticleLightboxImages(blocks: readonly ArticleBlock[]): ArticleMediaImage[] {
	const images: ArticleMediaImage[] = [];
	for (const block of blocks) {
		if (block.type === 'image') {
			images.push(block.image);
		} else if (block.type === 'image-grid') {
			images.push(...block.items);
		} else if (block.type === 'image-carousel') {
			images.push(...block.slides);
		}
	}
	return images;
}

export function getArticleBlockStats(blocks: readonly ArticleBlock[]): ArticleBlockStats {
	let textCount = 0;
	let imageCount = 0;
	let videoCount = 0;
	let tableCount = 0;
	let fileCount = 0;
	let eventCount = 0;

	for (const block of blocks) {
		switch (block.type) {
			case 'text':
			case 'quote':
			case 'callout':
			case 'list':
				textCount += 1;
				break;
			case 'image':
				imageCount += 1;
				break;
			case 'image-grid':
				imageCount += block.items.length;
				break;
			case 'image-carousel':
				imageCount += block.slides.length;
				break;
			case 'video':
				videoCount += 1;
				break;
			case 'table':
				tableCount += 1;
				break;
			case 'file':
				fileCount += block.files.length;
				break;
			case 'event':
				eventCount += block.eventIds.length;
				break;
			case 'divider':
				break;
		}
	}

	return {
		total: blocks.length,
		textCount,
		imageCount,
		videoCount,
		tableCount,
		fileCount,
		eventCount
	};
}

export function stepCarouselIndex(current: number, delta: number, total: number): number {
	if (total <= 0) return 0;
	return (((current + delta) % total) + total) % total;
}

export function buildTableCsv(block: ArticleTableBlock): string {
	const headers = block.columns.map((col) => col.label);
	const rows = block.rows.map((row) => block.columns.map((col) => row[col.key] ?? ''));
	if (block.footerRow) {
		rows.push(block.columns.map((col) => block.footerRow?.[col.key] ?? ''));
	}
	return generateCsvContent(headers, rows);
}

export function resolveAspectRatioClass(
	orientation: MediaOrientation,
	aspectRatio?: ImageAspectRatio
): string {
	if (aspectRatio) {
		switch (aspectRatio) {
			case '16/9':
				return 'aspect-[16/9]';
			case '4/3':
				return 'aspect-[4/3]';
			case '3/2':
				return 'aspect-[3/2]';
			case '3/4':
				return 'aspect-[3/4]';
			case '4/5':
				return 'aspect-[4/5]';
			case '9/16':
				return 'aspect-[9/16]';
			case '1/1':
				return 'aspect-square';
		}
	}
	if (orientation === 'portrait') return 'aspect-[3/4]';
	if (orientation === 'square') return 'aspect-square';
	return 'aspect-[16/9]';
}

export function getOrientationLabel(orientation: MediaOrientation): string {
	if (orientation === 'portrait') return 'Potret';
	if (orientation === 'square') return 'Persegi';
	return 'Lanskap';
}

export function shouldShowImageText(block: ArticleImageBlock): boolean {
	if (block.hideText) return false;
	const { caption, credit, figureLabel } = block.image;
	return Boolean(
		(caption && caption.trim().length > 0) ||
		(credit && credit.trim().length > 0) ||
		(figureLabel && figureLabel.trim().length > 0)
	);
}

export function resolveImageGridVariant(
	layout: ImageGridLayout | undefined,
	itemCount: number
): Exclude<ImageGridLayout, 'auto'> {
	if (layout && layout !== 'auto') {
		return layout;
	}
	if (itemCount <= 2) return 'grid-2';
	if (itemCount === 3) return 'grid-3';
	if (itemCount === 4) return 'grid-4';
	if (itemCount === 5) return 'grid-5';
	return 'grid-6';
}

export interface ArticleLightboxHeroInput {
	id: string;
	title: string;
	image?: string;
	imageAlt?: string;
	excerpt?: string;
	author?: string;
}

export function buildArticleLightboxImages(
	hero: ArticleLightboxHeroInput,
	blocks: readonly ArticleBlock[]
): ArticleMediaImage[] {
	const blockImgs = collectArticleLightboxImages(blocks);
	if (!hero.image) return blockImgs;
	const heroImg: ArticleMediaImage = {
		id: `hero-${hero.id}`,
		src: hero.image,
		alt: hero.imageAlt ?? hero.title,
		title: hero.title,
		orientation: 'landscape',
		aspectRatio: '16/9',
		figureLabel: 'Foto Utama · Lanskap 16:9',
		caption: hero.imageAlt ?? hero.excerpt ?? hero.title,
		credit: hero.author
	};
	return [heroImg, ...blockImgs];
}
