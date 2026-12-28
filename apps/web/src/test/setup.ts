import '@testing-library/jest-dom/vitest';

if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
	Range.prototype.getClientRects = () => ({
		length: 0,
		item: () => null,
		[Symbol.iterator]: () => ([] as DOMRect[]).values()
	});
}

if (typeof Range !== 'undefined' && !Range.prototype.getBoundingClientRect) {
	Range.prototype.getBoundingClientRect = () => new DOMRect();
}

if (typeof Text !== 'undefined' && !('getClientRects' in Text.prototype)) {
	Object.defineProperty(Text.prototype, 'getClientRects', {
		configurable: true,
		value: () => ({
			length: 0,
			item: () => null,
			[Symbol.iterator]: function* () {}
		})
	});
}

if (typeof document !== 'undefined' && !document.elementFromPoint) {
	document.elementFromPoint = () => null;
}
