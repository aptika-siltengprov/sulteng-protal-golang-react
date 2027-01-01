import { describe, expect, it } from 'vitest';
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
	stepCarouselIndex,
	type ArticleBlock
} from './model.blocks';

const FLAGSHIP_BLOCKS: ArticleBlock[] = [
	{ id: 't1', type: 'text', heading: 'Pengantar', content: '<p>Isi laporan.</p>' },
	{ id: 't2', type: 'text', heading: 'Tindak Lanjut', content: '<p>Rencana aksi.</p>' },
	{ id: 'q1', type: 'quote', quote: 'Kutipan resmi.', speaker: 'Kepala Dinas', role: 'Kadis' },
	{
		id: 'c1',
		type: 'callout',
		tone: 'info',
		eyebrow: 'Info',
		title: 'Catatan',
		body: 'Detail penting.'
	},
	{
		id: 'img-land',
		type: 'image',
		image: { id: 'i-l', src: '/images/a.jpg', alt: 'Lanskap', orientation: 'landscape' }
	},
	{
		id: 'img-port',
		type: 'image',
		image: { id: 'i-p', src: '/images/b.jpg', alt: 'Potret', orientation: 'portrait' }
	},
	{
		id: 'g3',
		type: 'image-grid',
		layout: 'grid-3',
		items: Array.from({ length: 3 }, (_, idx) => ({
			id: `g3-${idx}`,
			src: `/images/g3-${idx}.jpg`,
			alt: `Foto ${idx}`,
			orientation: 'landscape' as const
		}))
	},
	{
		id: 'g4',
		type: 'image-grid',
		layout: 'grid-4',
		items: Array.from({ length: 4 }, (_, idx) => ({
			id: `g4-${idx}`,
			src: `/images/g4-${idx}.jpg`,
			alt: `Foto ${idx}`,
			orientation: 'landscape' as const
		}))
	},
	{
		id: 'g5',
		type: 'image-grid',
		layout: 'grid-5',
		items: Array.from({ length: 5 }, (_, idx) => ({
			id: `g5-${idx}`,
			src: `/images/g5-${idx}.jpg`,
			alt: `Foto ${idx}`,
			orientation: 'landscape' as const
		}))
	},
	{
		id: 'g6',
		type: 'image-grid',
		layout: 'grid-6',
		items: Array.from({ length: 6 }, (_, idx) => ({
			id: `g6-${idx}`,
			src: `/images/g6-${idx}.jpg`,
			alt: `Foto ${idx}`,
			orientation: 'landscape' as const
		}))
	},
	{
		id: 'car1',
		type: 'image-carousel',
		title: 'Karusel',
		slides: [
			{ id: 's1', src: '/images/s1.jpg', alt: 'Slide 1', orientation: 'landscape' },
			{ id: 's2', src: '/images/s2.jpg', alt: 'Slide 2', orientation: 'portrait' }
		]
	},
	{
		id: 'tbl1',
		type: 'table',
		title: 'Tabel Koperasi',
		columns: [
			{ key: 'klaster', label: 'Klaster Wilayah' },
			{ key: 'koperasi', label: 'Koperasi Terintegrasi', numeric: true },
			{ key: 'umkm', label: 'UMKM Terverifikasi', numeric: true }
		],
		rows: [{ klaster: 'Kota Palu, Sigi & Donggala', koperasi: '184', umkm: '9.450' }],
		footerRow: { klaster: 'Total Provinsi Sulawesi Tengah', koperasi: '184', umkm: '9.450' }
	},
	{
		id: 'file1',
		type: 'file',
		title: 'Lampiran',
		files: Array.from({ length: 3 }, (_, idx) => ({
			id: `f-${idx}`,
			code: `SK-${idx}`,
			title: `Dokumen ${idx}`,
			format: 'PDF' as const,
			sizeLabel: '1 MB',
			updatedAt: '20 Des 2026',
			unit: 'Diskominfo',
			summary: 'Ringkasan',
			downloadFilename: `dok-${idx}.pdf`,
			downloadUrl: `https://cdn.sultengprov.go.id/dok-${idx}.pdf`
		}))
	},
	{
		id: 'vid-yt',
		type: 'video',
		title: 'Video Lanskap',
		caption: 'Liputan',
		sourceType: 'youtube',
		url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
		orientation: 'landscape',
		poster: '/images/v1.jpg',
		posterAlt: 'Poster 1'
	},
	{
		id: 'vid-p',
		type: 'video',
		title: 'Video Potret',
		caption: 'Shorts',
		sourceType: 'youtube',
		url: 'https://www.youtube.com/shorts/aqz-KE-bpKQ',
		orientation: 'portrait',
		poster: '/images/v2.jpg',
		posterAlt: 'Poster 2'
	},
	{
		id: 'ev1',
		type: 'event',
		title: 'Agenda',
		eventIds: ['ev-1', 'ev-2']
	}
];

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
		const blocks = FLAGSHIP_BLOCKS;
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

		const blocks = FLAGSHIP_BLOCKS;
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
