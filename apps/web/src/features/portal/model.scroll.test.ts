import { describe, expect, it } from 'vitest';
import {
	clamp,
	computeDocumentProgress,
	computeParallaxOffset,
	computeSectionScrollProgress,
	computeWordOpacities
} from './model.scroll';

describe('scroll math utilities', () => {
	it('bounds values safely and handles NaN', () => {
		expect(clamp(-0.5, 0, 1)).toBe(0);
		expect(clamp(1.75, 0, 1)).toBe(1);
		expect(clamp(0.42, 0, 1)).toBe(0.42);
		expect(clamp(Number.NaN, 0, 1)).toBe(0);
	});

	it('returns bounded [0, 1] document scroll progress', () => {
		expect(computeDocumentProgress(0, 3000, 900)).toBe(0);
		expect(computeDocumentProgress(1050, 3000, 900)).toBe(0.5);
		expect(computeDocumentProgress(2100, 3000, 900)).toBe(1);
		expect(computeDocumentProgress(2500, 3000, 900)).toBe(1);
		expect(computeDocumentProgress(100, 800, 900)).toBe(0);
	});

	it('tracks element entry to exit smoothly', () => {
		const vh = 900;
		const height = 600;
		expect(computeSectionScrollProgress(850, height, vh)).toBe(0);
		const mid = computeSectionScrollProgress(250, height, vh);
		expect(mid).toBeGreaterThan(0.3);
		expect(mid).toBeLessThan(0.7);
		expect(computeSectionScrollProgress(-500, height, vh)).toBe(1);
	});

	it('illuminates words monotonically from left to right', () => {
		const atStart = computeWordOpacities(10, 0, 0.25);
		expect(atStart).toHaveLength(10);
		expect(atStart.every((v) => v === 0.25)).toBe(true);

		const atMid = computeWordOpacities(10, 0.5, 0.25);
		expect(atMid[0]).toBe(1);
		expect(atMid[0]).toBeGreaterThanOrEqual(atMid[4] ?? 0);
		expect(atMid[4]).toBeGreaterThanOrEqual(atMid[9] ?? 0);

		const atEnd = computeWordOpacities(10, 1, 0.25);
		expect(atEnd.every((v) => v === 1)).toBe(true);
	});

	it('centers parallax offset at 0 at mid-scroll and bounds at +/- maxShiftPx', () => {
		expect(computeParallaxOffset(0, 20)).toBe(20);
		expect(computeParallaxOffset(0.5, 20)).toBe(0);
		expect(computeParallaxOffset(1, 20)).toBe(-20);
	});
});
