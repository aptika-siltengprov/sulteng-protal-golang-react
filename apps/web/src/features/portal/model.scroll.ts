export function clamp(value: number, min: number, max: number): number {
	if (Number.isNaN(value)) return min;
	return Math.min(max, Math.max(min, value));
}

export function computeDocumentProgress(
	scrollY: number,
	scrollHeight: number,
	viewportHeight: number
): number {
	const scrollable = scrollHeight - viewportHeight;
	if (scrollable <= 0) return 0;
	return clamp(scrollY / scrollable, 0, 1);
}

export function computeSectionScrollProgress(
	rectTop: number,
	rectHeight: number,
	viewportHeight: number,
	startRatio = 0.85,
	endRatio = 0.38
): number {
	if (viewportHeight <= 0 || rectHeight <= 0) return 0;
	const startY = viewportHeight * startRatio;
	const endY = viewportHeight * endRatio;
	const totalTravel = rectHeight + (startY - endY);
	if (totalTravel <= 0) return 1;
	const traveled = startY - rectTop;
	return clamp(traveled / totalTravel, 0, 1);
}

export function computeWordOpacities(
	wordCount: number,
	progress: number,
	minOpacity = 0.24,
	spread = 0.14
): number[] {
	if (wordCount <= 0) return [];
	const p = clamp(progress, 0, 1);
	const safeSpread = Math.max(spread, 0.01);

	return Array.from({ length: wordCount }, (_, index) => {
		const start = (index / wordCount) * (1 - safeSpread);
		const localProgress = clamp((p - start) / safeSpread, 0, 1);
		const eased = 1 - Math.pow(1 - localProgress, 2);
		return Number((minOpacity + (1 - minOpacity) * eased).toFixed(3));
	});
}

export function computeParallaxOffset(progress: number, maxShiftPx = 24): number {
	const p = clamp(progress, 0, 1);
	return Number(((0.5 - p) * 2 * maxShiftPx).toFixed(2));
}
