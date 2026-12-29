import { describe, expect, it } from 'vitest';
import { ARTICLE_BLOCKS_BY_ID } from './model.article-block-data';
import {
	buildTableCsv,
	collectArticleLightboxImages,
	extractArticleOutline,
	extractYouTubeInfo,
	getArticleBlockStats,
	parseVideoEmbed,
	resolveArticleSlugFromPath,
	resolveAspectRatioClass,
	resolveImageGridVariant,
	shouldShowImageText,
	stepCarouselIndex
} from './model.article-blocks';

describe('article blocks model', () => {
	it('parses /berita/:slug cleanly and ignores index or other routes', () => {
		expect(resolveArticleSlugFromPath('/berita/rakor-koperasi-desa-2026')).toBe(
			'rakor-koperasi-desa-2026'
		);
		expect(resolveArticleSlugFromPath('/berita/koridor-pesisir-tw3/')).toBe('koridor-pesisir-tw3');
		expect(resolveArticleSlugFromPath('/berita/pelatihan-vco-kelapa?utm=1#top')).toBe(
			'pelatihan-vco-kelapa'
		);
		expect(resolveArticleSlugFromPath('/berita')).toBeNull();
		expect(resolveArticleSlugFromPath('/berita/')).toBeNull();
		expect(resolveArticleSlugFromPath('/layanan/pajak')).toBeNull();
		expect(resolveArticleSlugFromPath('/')).toBeNull();
	});

	it('handles YouTube watch, youtu.be, Shorts, Vimeo, native, and rejects unsafe URLs', () => {
		const ytWatch = parseVideoEmbed(
			'youtube',
			'https://www.youtube.com/watch?v=M7lc1UVf-VE',
			'landscape'
		);
		expect(ytWatch.isValid).toBe(true);
		expect(ytWatch.provider).toBe('youtube');
		expect(ytWatch.videoId).toBe('M7lc1UVf-VE');
		expect(ytWatch.isShorts).toBe(false);
		expect(ytWatch.isPortraitRecommended).toBe(false);
		expect(ytWatch.embedUrl).toMatch(/youtube-nocookie\.com\/embed\/M7lc1UVf-VE/);

		const ytShorts = parseVideoEmbed(
			'youtube',
			'https://www.youtube.com/shorts/aqz-KE-bpKQ',
			'portrait'
		);
		expect(ytShorts.isValid).toBe(true);
		expect(ytShorts.isShorts).toBe(true);
		expect(ytShorts.isPortraitRecommended).toBe(true);
		expect(ytShorts.videoId).toBe('aqz-KE-bpKQ');

		expect(extractYouTubeInfo('https://youtu.be/M7lc1UVf-VE')).toEqual({
			videoId: 'M7lc1UVf-VE',
			isShorts: false
		});

		const vimeo = parseVideoEmbed('embed', 'https://vimeo.com/76979871', 'landscape');
		expect(vimeo.provider).toBe('vimeo');
		expect(vimeo.embedUrl).toBe('https://player.vimeo.com/video/76979871');

		const nativePortrait = parseVideoEmbed('native', '', 'portrait');
		expect(nativePortrait.isValid).toBe(true);
		expect(nativePortrait.isPortraitRecommended).toBe(true);

		const unsafe = parseVideoEmbed('embed', 'javascript:alert(1)', 'landscape');
		expect(unsafe.isValid).toBe(false);
		expect(unsafe.embedUrl).toBeNull();
	});

	it('covers textless images, grids 3/4/5/6, and all dynamic block types in the flagship article', () => {
		const blocks = ARTICLE_BLOCKS_BY_ID['rakor-koperasi-desa-2026']!;
		expect(blocks.length).toBeGreaterThanOrEqual(10);

		const types = new Set(blocks.map((b) => b.type));
		expect(types.has('text')).toBe(true);
		expect(types.has('quote')).toBe(true);
		expect(types.has('callout')).toBe(true);
		expect(types.has('image')).toBe(true);
		expect(types.has('image-grid')).toBe(true);
		expect(types.has('image-carousel')).toBe(true);
		expect(types.has('table')).toBe(true);
		expect(types.has('file')).toBe(true);
		expect(types.has('video')).toBe(true);
		expect(types.has('event')).toBe(true);

		const imageBlocks = blocks.filter((b) => b.type === 'image');
		expect(
			imageBlocks.some((b) => !shouldShowImageText(b) && b.image.orientation === 'landscape')
		).toBe(true);
		expect(
			imageBlocks.some((b) => !shouldShowImageText(b) && b.image.orientation === 'portrait')
		).toBe(true);

		const gridVariants = new Set(
			blocks
				.filter((b) => b.type === 'image-grid')
				.map((b) => resolveImageGridVariant(b.layout, b.items.length))
		);
		expect(gridVariants.has('grid-3')).toBe(true);
		expect(gridVariants.has('grid-4')).toBe(true);
		expect(gridVariants.has('grid-5')).toBe(true);
		expect(gridVariants.has('grid-6')).toBe(true);

		const images = collectArticleLightboxImages(blocks);
		expect(images.some((img) => img.orientation === 'landscape')).toBe(true);
		expect(images.some((img) => img.orientation === 'portrait')).toBe(true);
		expect(images.every((img) => img.src.startsWith('/images/'))).toBe(true);

		const videos = blocks.filter((b) => b.type === 'video');
		expect(videos.some((v) => v.orientation === 'landscape' && v.sourceType === 'youtube')).toBe(
			true
		);
		expect(videos.some((v) => v.orientation === 'portrait')).toBe(true);

		const stats = getArticleBlockStats(blocks);
		expect(stats.imageCount).toBeGreaterThanOrEqual(18);
		expect(stats.videoCount).toBeGreaterThanOrEqual(2);
		expect(stats.fileCount).toBeGreaterThanOrEqual(3);
		expect(stats.tableCount).toBe(1);
		expect(stats.eventCount).toBeGreaterThanOrEqual(2);

		expect(extractArticleOutline(blocks).length).toBeGreaterThanOrEqual(5);
	});

	it('resolves image grid variants and text visibility deterministically', () => {
		expect(resolveImageGridVariant('auto', 2)).toBe('grid-2');
		expect(resolveImageGridVariant('auto', 3)).toBe('grid-3');
		expect(resolveImageGridVariant('auto', 4)).toBe('grid-4');
		expect(resolveImageGridVariant('auto', 5)).toBe('grid-5');
		expect(resolveImageGridVariant('auto', 6)).toBe('grid-6');
		expect(resolveImageGridVariant('auto', 9)).toBe('grid-6');
		expect(resolveImageGridVariant('grid-5', 3)).toBe('grid-5');

		expect(
			shouldShowImageText({
				id: 'pure-1',
				type: 'image',
				image: { id: 'i1', src: '/images/a.jpg', alt: 'Foto', orientation: 'landscape' }
			})
		).toBe(false);
		expect(
			shouldShowImageText({
				id: 'hidden-1',
				type: 'image',
				hideText: true,
				image: {
					id: 'i2',
					src: '/images/a.jpg',
					alt: 'Foto',
					orientation: 'landscape',
					caption: 'Hidden'
				}
			})
		).toBe(false);
		expect(
			shouldShowImageText({
				id: 'cap-1',
				type: 'image',
				image: {
					id: 'i3',
					src: '/images/a.jpg',
					alt: 'Foto',
					orientation: 'landscape',
					caption: 'Visible'
				}
			})
		).toBe(true);
	});

	it('wraps carousel index and builds CSV including footer row', () => {
		expect(stepCarouselIndex(0, -1, 4)).toBe(3);
		expect(stepCarouselIndex(3, 1, 4)).toBe(0);
		expect(stepCarouselIndex(1, 1, 4)).toBe(2);
		expect(stepCarouselIndex(0, 1, 0)).toBe(0);

		const blocks = ARTICLE_BLOCKS_BY_ID['rakor-koperasi-desa-2026']!;
		const tableBlock = blocks.find((b) => b.type === 'table');
		expect(tableBlock && tableBlock.type === 'table').toBe(true);
		const csv = buildTableCsv(tableBlock!);
		expect(csv).toMatch(/^Klaster Wilayah,Koperasi Terintegrasi/);
		expect(csv).toMatch(/"Kota Palu, Sigi & Donggala",184,9\.450/);
		expect(csv).toMatch(/Total Provinsi Sulawesi Tengah/);
	});

	it('resolves Tailwind aspect ratio classes', () => {
		expect(resolveAspectRatioClass('landscape')).toBe('aspect-[16/9]');
		expect(resolveAspectRatioClass('portrait')).toBe('aspect-[3/4]');
		expect(resolveAspectRatioClass('square')).toBe('aspect-square');
		expect(resolveAspectRatioClass('portrait', '9/16')).toBe('aspect-[9/16]');
	});
});
