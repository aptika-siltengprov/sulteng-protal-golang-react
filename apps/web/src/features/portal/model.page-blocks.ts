import {
	INFORMATIVE_TOPIC_PACKS,
	InformativeTopicPack,
	PAGE_BLOCK_CATALOG,
	PageBlock,
	PageBlockCatalogEntry,
	PageBlockCategory,
	PageBlockType
} from './model.page-blocks-data';

export const DYNAMIC_PAGE_STORAGE_KEY = 'sulteng_dynamic_blocks_page_v1';

export type DynamicPageDensity = 'compact' | 'standard' | 'complete';

export interface RandomizePageOptions {
	/** Optional deterministic seed for reproducible testing */
	seed?: number;
	/** Target total block count (including opening hero & optional closing CTA) */
	blockCount?: number;
	/** Optional specific topic ID; omit or pass 'mixed' to randomize or mix topics */
	topicId?: string | 'random' | 'mixed';
	/** Previous page signature so consecutive randomizations always feel fresh */
	avoidSignature?: string;
}

export interface DynamicPageDocument {
	id: string;
	topicId: string;
	topicLabel: string;
	isMixedTopic: boolean;
	seed: number;
	blocks: PageBlock[];
}

export interface DynamicPageSummary {
	totalBlocks: number;
	uniqueTypes: number;
	hasHero: boolean;
	hasClosingCta: boolean;
	categoryCounts: Record<Exclude<PageBlockCategory, 'Semua Blok'>, number>;
}

const HERO_TYPES: readonly PageBlockType[] = ['hero-split', 'hero-editorial'];
const BODY_TYPES: readonly PageBlockType[] = [
	'metric-strip',
	'split-feature',
	'card-grid',
	'process-steps',
	'data-table',
	'accordion-faq',
	'statement-quote',
	'document-list',
	'media-gallery',
	'text-editorial-lead',
	'text-two-column',
	'text-sidebar-notes',
	'text-numbered-brief',
	'news-featured-split',
	'news-editorial-grid',
	'news-popular-ranked',
	'news-compact-wire',
	'team-portrait-grid',
	'team-directory-roster'
];

export function getBlockFamily(type: PageBlockType): string {
	if (type.startsWith('hero-')) return 'hero';
	if (type.startsWith('text-')) return 'text';
	if (type.startsWith('news-')) return 'news';
	if (type.startsWith('team-')) return 'team';
	return type;
}

/**
 * Fast deterministic Mulberry32 PRNG so randomizeDynamicPage is both genuinely varied
 * in production and 100% reproducible in unit tests.
 */
export function createSeededRng(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function densityToBlockCount(density: DynamicPageDensity): number {
	if (density === 'compact') return 4;
	if (density === 'complete') return 8;
	return 6;
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
	const next = [...items];
	for (let i = next.length - 1; i > 0; i -= 1) {
		const j = Math.floor(rng() * (i + 1));
		const tmp = next[i]!;
		next[i] = next[j]!;
		next[j] = tmp;
	}
	return next;
}

function cloneBlockWithInstanceId(
	block: PageBlock,
	instanceKey: string,
	rng?: () => number
): PageBlock {
	const cloned = JSON.parse(JSON.stringify(block)) as PageBlock;
	cloned.id = `${block.type}-${instanceKey}`;
	if (cloned.type === 'split-feature' && rng) {
		cloned.mediaPosition = rng() > 0.5 ? 'left' : 'right';
	}
	return cloned;
}

export function computePageSignature(blocks: readonly PageBlock[], topicId: string): string {
	return `${topicId}:${blocks.map((b) => b.type).join('>')}`;
}

export function getTopicPackById(topicId?: string): InformativeTopicPack {
	return INFORMATIVE_TOPIC_PACKS.find((pack) => pack.id === topicId) ?? INFORMATIVE_TOPIC_PACKS[0]!;
}

export function getBlockCatalogMeta(type: PageBlockType): PageBlockCatalogEntry {
	return PAGE_BLOCK_CATALOG.find((entry) => entry.type === type) ?? PAGE_BLOCK_CATALOG[0]!;
}

/**
 * Creates a fresh single block instance from a specific topic pack (or default pack).
 */
export function createBlockInstance(
	type: PageBlockType,
	topicId?: string,
	suffix?: string
): PageBlock {
	const pack = getTopicPackById(topicId);
	const template = pack.blocks[type];
	const uniqueSuffix =
		suffix ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
	return cloneBlockWithInstanceId(template, uniqueSuffix);
}

/**
 * Generates a coherent, informative dynamic page composed PURELY from blocks:
 * - Always opens with a Hero block (`hero-split` or `hero-editorial`)
 * - Mixes diverse middle informative blocks with zero consecutive duplicate types
 * - Closes with a CTA/Contact banner when blockCount >= 4
 * - Supports cohesive single-topic generation OR multi-topic mixing
 */
export function randomizeDynamicPage(options: RandomizePageOptions = {}): DynamicPageDocument {
	const clampedCount = Math.max(2, Math.min(12, Math.floor(options.blockCount ?? 6)));
	const baseSeed =
		typeof options.seed === 'number' && Number.isFinite(options.seed)
			? Math.floor(options.seed)
			: Math.floor(Date.now() % 1000000000) ^ Math.floor(Math.random() * 999999);

	const attemptBuild = (seed: number): DynamicPageDocument => {
		const rng = createSeededRng(seed);
		const isMixedTopic = options.topicId === 'mixed';

		let primaryPack: InformativeTopicPack;
		if (options.topicId && options.topicId !== 'random' && options.topicId !== 'mixed') {
			primaryPack = getTopicPackById(options.topicId);
		} else {
			const packIdx = Math.floor(rng() * INFORMATIVE_TOPIC_PACKS.length);
			primaryPack = INFORMATIVE_TOPIC_PACKS[packIdx] ?? INFORMATIVE_TOPIC_PACKS[0]!;
		}

		const pickPackForBlock = (): InformativeTopicPack => {
			if (!isMixedTopic) return primaryPack;
			const idx = Math.floor(rng() * INFORMATIVE_TOPIC_PACKS.length);
			return INFORMATIVE_TOPIC_PACKS[idx] ?? primaryPack;
		};

		const blocks: PageBlock[] = [];

		// 1. Opening Hero Block
		const heroType = HERO_TYPES[Math.floor(rng() * HERO_TYPES.length)] ?? 'hero-split';
		blocks.push(cloneBlockWithInstanceId(primaryPack.blocks[heroType], `${seed}-0`, rng));

		// 2. Reserve closing CTA when >= 4 blocks
		const includeClosingCta = clampedCount >= 4;
		const middleSlotCount = clampedCount - 1 - (includeClosingCta ? 1 : 0);

		// 3. Pick diverse middle blocks (no duplicates, never adjacent same-family variants)
		const remainingPool = shuffleWithRng(BODY_TYPES, rng);
		const chosenMiddleTypes: PageBlockType[] = [];

		for (let i = 0; i < middleSlotCount; i += 1) {
			const prevType = chosenMiddleTypes[chosenMiddleTypes.length - 1];
			const prevFamily = prevType ? getBlockFamily(prevType) : null;

			let candidateIdx = remainingPool.findIndex(
				(candidate) => getBlockFamily(candidate) !== prevFamily
			);
			if (candidateIdx === -1) candidateIdx = 0;

			const [nextType] = remainingPool.splice(candidateIdx, 1);
			const safeType = nextType ?? 'card-grid';
			chosenMiddleTypes.push(safeType);

			const chosenPack = pickPackForBlock();
			blocks.push(cloneBlockWithInstanceId(chosenPack.blocks[safeType], `${seed}-${i + 1}`, rng));
		}

		// 4. Closing CTA Block
		if (includeClosingCta) {
			blocks.push(
				cloneBlockWithInstanceId(primaryPack.blocks['cta-banner'], `${seed}-closing`, rng)
			);
		}

		return {
			id: `dyn-page-${seed}`,
			topicId: isMixedTopic ? 'mixed' : primaryPack.id,
			topicLabel: isMixedTopic ? `Campuran Lintas Topik (${primaryPack.label})` : primaryPack.label,
			isMixedTopic,
			seed,
			blocks
		};
	};

	// Avoid returning the exact same signature back-to-back when avoidSignature is given
	for (let offset = 0; offset < 6; offset += 1) {
		const candidate = attemptBuild(baseSeed + offset * 7919);
		if (
			!options.avoidSignature ||
			computePageSignature(candidate.blocks, candidate.topicId) !== options.avoidSignature
		) {
			return candidate;
		}
	}

	return attemptBuild(baseSeed + 99991);
}

export function addBlockToPage(
	blocks: readonly PageBlock[],
	type: PageBlockType,
	topicId?: string,
	insertIndex?: number
): PageBlock[] {
	const instance = createBlockInstance(type, topicId);
	if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= blocks.length) {
		const next = [...blocks];
		next.splice(insertIndex, 0, instance);
		return next;
	}

	// Smart default placement: Hero goes to top; body blocks go before trailing CTA banner if present
	if (type === 'hero-split' || type === 'hero-editorial') {
		return [instance, ...blocks];
	}
	const lastBlock = blocks[blocks.length - 1];
	if (lastBlock && lastBlock.type === 'cta-banner' && type !== 'cta-banner') {
		return [...blocks.slice(0, -1), instance, lastBlock];
	}
	return [...blocks, instance];
}

export function removeBlockFromPage(blocks: readonly PageBlock[], blockId: string): PageBlock[] {
	return blocks.filter((block) => block.id !== blockId);
}

export function moveBlockInPage(
	blocks: readonly PageBlock[],
	blockId: string,
	direction: 'up' | 'down'
): PageBlock[] {
	const idx = blocks.findIndex((block) => block.id === blockId);
	if (idx === -1) return [...blocks];
	const target = direction === 'up' ? idx - 1 : idx + 1;
	if (target < 0 || target >= blocks.length) return [...blocks];

	const next = [...blocks];
	const [moved] = next.splice(idx, 1);
	if (!moved) return [...blocks];
	next.splice(target, 0, moved);
	return next;
}

/**
 * Cycles a single block's informative content across the 4 topic packs (or flips split-feature layout)
 * so users can mix content from any topic directly inside a live dynamic page.
 */
export function cycleBlockTopicContent(
	blocks: readonly PageBlock[],
	blockId: string,
	currentTopicIndexSeed?: number
): PageBlock[] {
	return blocks.map((block, index) => {
		if (block.id !== blockId) return block;

		// Identify which topic pack currently matches this block by headline/title/quote
		const currentIdx = INFORMATIVE_TOPIC_PACKS.findIndex((pack) => {
			const candidate = pack.blocks[block.type];
			if (block.type === 'hero-split' && candidate.type === 'hero-split') {
				return block.primaryHeadline === candidate.primaryHeadline;
			}
			if (block.type === 'statement-quote' && candidate.type === 'statement-quote') {
				return block.quote === candidate.quote;
			}
			if (block.type === 'cta-banner' && candidate.type === 'cta-banner') {
				return block.primaryHeadline === candidate.primaryHeadline;
			}
			if (block.type === 'text-two-column' && candidate.type === 'text-two-column') {
				return block.primaryHeadline === candidate.primaryHeadline;
			}
			if ('title' in block && 'title' in candidate) {
				return block.title === candidate.title;
			}
			return false;
		});

		const baseIdx = currentIdx >= 0 ? currentIdx : (currentTopicIndexSeed ?? index);
		const nextPack = INFORMATIVE_TOPIC_PACKS[(baseIdx + 1) % INFORMATIVE_TOPIC_PACKS.length]!;
		const replacement = cloneBlockWithInstanceId(
			nextPack.blocks[block.type],
			`${Date.now().toString(36)}-${index}`
		);
		replacement.id = block.id;
		return replacement;
	});
}

export function toggleSplitFeatureDirection(
	blocks: readonly PageBlock[],
	blockId: string
): PageBlock[] {
	return blocks.map((block) => {
		if (block.id !== blockId || block.type !== 'split-feature') return block;
		return {
			...block,
			mediaPosition: block.mediaPosition === 'left' ? 'right' : 'left'
		};
	});
}

export function filterBlockCatalog(
	category: PageBlockCategory,
	rawQuery = ''
): PageBlockCatalogEntry[] {
	const q = rawQuery.trim().toLowerCase();
	return PAGE_BLOCK_CATALOG.filter((entry) => {
		const categoryMatch = category === 'Semua Blok' || entry.category === category;
		if (!categoryMatch) return false;
		if (!q) return true;
		const haystack =
			`${entry.index} ${entry.name} ${entry.type} ${entry.category} ${entry.summary} ${entry.bestFor}`.toLowerCase();
		return haystack.includes(q);
	});
}

export function summarizePageBlocks(blocks: readonly PageBlock[]): DynamicPageSummary {
	const types = new Set<PageBlockType>();
	const categoryCounts: Record<Exclude<PageBlockCategory, 'Semua Blok'>, number> = {
		Pembuka: 0,
		'Teks & Paragraf': 0,
		'Berita & Artikel': 0,
		'Tim & Organisasi': 0,
		'Narasi & Media': 0,
		'Data & Terstruktur': 0,
		'Panduan & Aksi': 0
	};

	for (const block of blocks) {
		types.add(block.type);
		const meta = getBlockCatalogMeta(block.type);
		categoryCounts[meta.category] += 1;
	}

	return {
		totalBlocks: blocks.length,
		uniqueTypes: types.size,
		hasHero: blocks.some((b) => b.type === 'hero-split' || b.type === 'hero-editorial'),
		hasClosingCta: blocks.some((b) => b.type === 'cta-banner'),
		categoryCounts
	};
}

export function loadSavedDynamicPage(): DynamicPageDocument {
	if (typeof window === 'undefined') {
		return randomizeDynamicPage({ seed: 202601, blockCount: 6, topicId: 'beasiswa-berani-cerdas' });
	}
	try {
		const raw = window.localStorage.getItem(DYNAMIC_PAGE_STORAGE_KEY);
		if (!raw) {
			return randomizeDynamicPage({
				seed: 202601,
				blockCount: 6,
				topicId: 'beasiswa-berani-cerdas'
			});
		}
		const parsed = JSON.parse(raw) as Partial<DynamicPageDocument>;
		if (!parsed || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) {
			return randomizeDynamicPage({
				seed: 202601,
				blockCount: 6,
				topicId: 'beasiswa-berani-cerdas'
			});
		}
		return {
			id: typeof parsed.id === 'string' ? parsed.id : 'dyn-page-saved',
			topicId: typeof parsed.topicId === 'string' ? parsed.topicId : 'custom',
			topicLabel: typeof parsed.topicLabel === 'string' ? parsed.topicLabel : 'Susunan Kustom',
			isMixedTopic: Boolean(parsed.isMixedTopic),
			seed: typeof parsed.seed === 'number' ? parsed.seed : 202601,
			blocks: parsed.blocks as PageBlock[]
		};
	} catch {
		return randomizeDynamicPage({ seed: 202601, blockCount: 6, topicId: 'beasiswa-berani-cerdas' });
	}
}

export function saveDynamicPageToStorage(doc: DynamicPageDocument): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(DYNAMIC_PAGE_STORAGE_KEY, JSON.stringify(doc));
	} catch {
		// Ignore restricted storage quota errors
	}
}
