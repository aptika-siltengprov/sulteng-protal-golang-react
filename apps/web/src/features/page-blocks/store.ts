import { useSyncExternalStore } from 'react';
import {
	addBlockToPage,
	computePageSignature,
	cycleBlockTopicContent,
	densityToBlockCount,
	loadSavedDynamicPage,
	moveBlockInPage,
	randomizeDynamicPage,
	removeBlockFromPage,
	saveDynamicPageToStorage,
	toggleSplitFeatureDirection,
	type DynamicPageDensity,
	type DynamicPageDocument
} from './model';
import type { PageBlockType } from './model.mock';

interface DynamicPageStoreState {
	page: DynamicPageDocument;
	density: DynamicPageDensity;
	topicMode: string;
}

const listeners = new Set<() => void>();
let state: DynamicPageStoreState | null = null;

function ensureState(): DynamicPageStoreState {
	if (!state) {
		state = {
			page: loadSavedDynamicPage(),
			density: 'standard',
			topicMode: 'random'
		};
	}
	return state;
}

function emit(next: DynamicPageStoreState) {
	state = next;
	for (const listener of listeners) {
		listener();
	}
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function getSnapshot(): DynamicPageStoreState {
	return ensureState();
}

export function resetDynamicPageStore() {
	state = null;
	for (const listener of listeners) {
		listener();
	}
}

function updatePage(nextPage: DynamicPageDocument) {
	const current = ensureState();
	saveDynamicPageToStorage(nextPage);
	emit({ ...current, page: nextPage });
}

export function setDynamicDensity(density: DynamicPageDensity) {
	const current = ensureState();
	emit({ ...current, density });
}

export function setDynamicTopicMode(topicMode: string) {
	const current = ensureState();
	emit({ ...current, topicMode });
}

export function randomizeStoredDynamicPage(
	overrideTopicMode?: string,
	overrideDensity?: DynamicPageDensity
) {
	const current = ensureState();
	const mode = overrideTopicMode ?? current.topicMode;
	const nextDensity = overrideDensity ?? current.density;
	const nextDoc = randomizeDynamicPage({
		blockCount: densityToBlockCount(nextDensity),
		topicId: mode,
		avoidSignature: computePageSignature(current.page.blocks, current.page.topicId)
	});
	updatePage(nextDoc);
}

export function addDynamicBlock(type: PageBlockType) {
	const current = ensureState();
	const topicHint =
		current.page.topicId !== 'mixed' && current.page.topicId !== 'custom'
			? current.page.topicId
			: undefined;
	updatePage({
		...current.page,
		blocks: addBlockToPage(current.page.blocks, type, topicHint)
	});
}

export function removeDynamicBlock(blockId: string) {
	const current = ensureState();
	updatePage({
		...current.page,
		blocks: removeBlockFromPage(current.page.blocks, blockId)
	});
}

export function moveDynamicBlock(blockId: string, direction: 'up' | 'down') {
	const current = ensureState();
	updatePage({
		...current.page,
		blocks: moveBlockInPage(current.page.blocks, blockId, direction)
	});
}

export function cycleDynamicBlockContent(blockId: string) {
	const current = ensureState();
	updatePage({
		...current.page,
		isMixedTopic: true,
		blocks: cycleBlockTopicContent(current.page.blocks, blockId)
	});
}

export function flipSplitDynamicBlock(blockId: string) {
	const current = ensureState();
	updatePage({
		...current.page,
		blocks: toggleSplitFeatureDirection(current.page.blocks, blockId)
	});
}

export function useDynamicPageStore() {
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
