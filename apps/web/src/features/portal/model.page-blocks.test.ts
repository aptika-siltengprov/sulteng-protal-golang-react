import { describe, expect, it } from 'vitest';
import {
	getAllShowcaseBlocks,
	INFORMATIVE_TOPIC_PACKS,
	PAGE_BLOCK_CATALOG
} from './model.page-blocks-data';
import {
	addBlockToPage,
	computePageSignature,
	cycleBlockTopicContent,
	densityToBlockCount,
	filterBlockCatalog,
	getBlockFamily,
	moveBlockInPage,
	randomizeDynamicPage,
	removeBlockFromPage,
	summarizePageBlocks,
	toggleSplitFeatureDirection
} from './model.page-blocks';

describe('page block model', () => {
	it('defines 22 distinct modular blocks across every topic pack', () => {
		expect(PAGE_BLOCK_CATALOG).toHaveLength(22);
		const catalogTypes = new Set(PAGE_BLOCK_CATALOG.map((entry) => entry.type));
		expect(catalogTypes.size).toBe(22);

		expect(filterBlockCatalog('Teks & Paragraf')).toHaveLength(4);
		expect(filterBlockCatalog('Berita & Artikel')).toHaveLength(4);
		expect(filterBlockCatalog('Tim & Organisasi')).toHaveLength(2);

		for (const pack of INFORMATIVE_TOPIC_PACKS) {
			for (const entry of PAGE_BLOCK_CATALOG) {
				const block = pack.blocks[entry.type];
				expect(block, `Topic pack "${pack.id}" missing block type "${entry.type}"`).toBeDefined();
				expect(block.type).toBe(entry.type);
			}
		}

		const showcase = getAllShowcaseBlocks();
		expect(showcase).toHaveLength(22);
		expect(new Set(showcase.map((item) => item.block.type)).size).toBe(22);
	});

	it('creates coherent randomized pages with hero first, CTA last, and no adjacent same-family duplicates', () => {
		for (const seed of [1001, 2026, 3033, 4049, 5555]) {
			const page = randomizeDynamicPage({ seed, blockCount: 8 });
			expect(page.blocks).toHaveLength(8);
			expect(['hero-split', 'hero-editorial']).toContain(page.blocks[0]?.type);
			expect(page.blocks[page.blocks.length - 1]?.type).toBe('cta-banner');

			for (let i = 1; i < page.blocks.length; i += 1) {
				expect(page.blocks[i]?.type).not.toBe(page.blocks[i - 1]?.type);
				expect(getBlockFamily(page.blocks[i]!.type)).not.toBe(
					getBlockFamily(page.blocks[i - 1]!.type)
				);
			}
		}

		expect(densityToBlockCount('compact')).toBe(4);
		expect(densityToBlockCount('standard')).toBe(6);
		expect(densityToBlockCount('complete')).toBe(8);
	});

	it('varies composition across seeds and honors avoidSignature', () => {
		const first = randomizeDynamicPage({ seed: 42, blockCount: 6 });
		const sameSeed = randomizeDynamicPage({ seed: 42, blockCount: 6 });
		expect(computePageSignature(first.blocks, first.topicId)).toBe(
			computePageSignature(sameSeed.blocks, sameSeed.topicId)
		);

		const avoided = randomizeDynamicPage({
			seed: 42,
			blockCount: 6,
			avoidSignature: computePageSignature(first.blocks, first.topicId)
		});
		expect(computePageSignature(first.blocks, first.topicId)).not.toBe(
			computePageSignature(avoided.blocks, avoided.topicId)
		);

		const mixed = randomizeDynamicPage({ seed: 777, blockCount: 8, topicId: 'mixed' });
		expect(mixed.isMixedTopic).toBe(true);
		expect(mixed.blocks).toHaveLength(8);
	});

	it('supports immutable add, remove, reorder, cycle content, and flip split mutations', () => {
		const base = randomizeDynamicPage({
			seed: 2026,
			blockCount: 4,
			topicId: 'beasiswa-berani-cerdas'
		});
		const initialLength = base.blocks.length;

		const withText = addBlockToPage(base.blocks, 'text-two-column', 'beasiswa-berani-cerdas');
		const withNews = addBlockToPage(withText, 'news-popular-ranked', 'infrastruktur-konektivitas');
		const withTeam = addBlockToPage(withNews, 'team-portrait-grid', 'umkm-ekonomi-kreatif');
		expect(withTeam).toHaveLength(initialLength + 3);
		expect(withTeam[withTeam.length - 1]?.type).toBe('cta-banner');

		const textBlock = withTeam.find((b) => b.type === 'text-two-column');
		expect(textBlock?.type).toBe('text-two-column');
		const cycledText = cycleBlockTopicContent(withTeam, textBlock!.id);
		const nextTextBlock = cycledText.find((b) => b.id === textBlock!.id);
		expect(nextTextBlock?.type).toBe('text-two-column');
		if (textBlock?.type === 'text-two-column' && nextTextBlock?.type === 'text-two-column') {
			expect(nextTextBlock.primaryHeadline).not.toBe(textBlock.primaryHeadline);
		}

		const afterAdd = addBlockToPage(cycledText, 'split-feature', 'umkm-ekonomi-kreatif');
		const addedBlock = afterAdd[afterAdd.length - 2]!;
		expect(addedBlock.type).toBe('split-feature');

		const prevDir = addedBlock.type === 'split-feature' ? addedBlock.mediaPosition : 'right';
		const flipped = toggleSplitFeatureDirection(afterAdd, addedBlock.id);
		const flippedBlock = flipped.find((b) => b.id === addedBlock.id);
		expect(flippedBlock?.type).toBe('split-feature');
		if (flippedBlock?.type === 'split-feature') {
			expect(flippedBlock.mediaPosition).not.toBe(prevDir);
		}

		const movedUp = moveBlockInPage(flipped, addedBlock.id, 'up');
		expect(movedUp.findIndex((b) => b.id === addedBlock.id)).toBe(afterAdd.length - 3);

		const removed = removeBlockFromPage(movedUp, addedBlock.id);
		expect(removed.some((b) => b.id === addedBlock.id)).toBe(false);
	});

	it('classifies and filters all 22 blocks accurately', () => {
		expect(filterBlockCatalog('Semua Blok')).toHaveLength(22);
		expect(filterBlockCatalog('Pembuka')).toHaveLength(2);
		expect(filterBlockCatalog('Teks & Paragraf')).toHaveLength(4);
		expect(filterBlockCatalog('Berita & Artikel')).toHaveLength(4);
		expect(filterBlockCatalog('Tim & Organisasi')).toHaveLength(2);
		expect(filterBlockCatalog('Data & Terstruktur')).toHaveLength(3);
		expect(filterBlockCatalog('Narasi & Media')).toHaveLength(4);
		expect(filterBlockCatalog('Panduan & Aksi')).toHaveLength(3);

		const csvMatches = filterBlockCatalog('Semua Blok', 'CSV');
		expect(csvMatches.some((item) => item.type === 'data-table')).toBe(true);

		const teamMatches = filterBlockCatalog('Semua Blok', 'Tim');
		expect(teamMatches.filter((m) => m.category === 'Tim & Organisasi')).toHaveLength(2);

		const page = randomizeDynamicPage({ seed: 303, blockCount: 6 });
		const summary = summarizePageBlocks(page.blocks);
		expect(summary.totalBlocks).toBe(6);
		expect(summary.hasHero).toBe(true);
		expect(summary.hasClosingCta).toBe(true);
		expect(summary.uniqueTypes).toBe(6);
	});
});
