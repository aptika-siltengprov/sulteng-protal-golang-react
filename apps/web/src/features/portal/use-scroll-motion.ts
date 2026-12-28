import { useEffect, useState, type RefObject } from 'react';
import { computeDocumentProgress, computeSectionScrollProgress } from './model.scroll';

export function useDocumentScrollProgress(): number {
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		let rafId = 0;

		const update = () => {
			rafId = 0;
			const next = computeDocumentProgress(
				window.scrollY,
				document.documentElement.scrollHeight,
				window.innerHeight
			);
			setProgress(next);
		};

		const onScroll = () => {
			if (rafId === 0) {
				rafId = window.requestAnimationFrame(update);
			}
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (rafId) window.cancelAnimationFrame(rafId);
		};
	}, []);

	return progress;
}

export function useSectionScrollProgress(
	ref: RefObject<HTMLElement | null>,
	startRatio = 0.84,
	endRatio = 0.36
): number {
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let rafId = 0;

		const update = () => {
			rafId = 0;
			if (prefersReduced) {
				setProgress(1);
				return;
			}
			const el = ref.current;
			if (!el) return;
			const rect = el.getBoundingClientRect();
			const next = computeSectionScrollProgress(
				rect.top,
				rect.height,
				window.innerHeight,
				startRatio,
				endRatio
			);
			setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev));
		};

		const onScroll = () => {
			if (rafId === 0) {
				rafId = window.requestAnimationFrame(update);
			}
		};

		rafId = window.requestAnimationFrame(update);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (rafId) window.cancelAnimationFrame(rafId);
		};
	}, [ref, startRatio, endRatio]);

	return progress;
}

export function useInViewOnce(ref: RefObject<HTMLElement | null>, threshold = 0.12): boolean {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (prefersReduced || typeof IntersectionObserver === 'undefined') {
			const rafId = window.requestAnimationFrame(() => setVisible(true));
			return () => window.cancelAnimationFrame(rafId);
		}

		const rect = el.getBoundingClientRect();
		if (rect.top < window.innerHeight * 0.96) {
			const rafId = window.requestAnimationFrame(() => setVisible(true));
			return () => window.cancelAnimationFrame(rafId);
		}

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setVisible(true);
						observer.disconnect();
						break;
					}
				}
			},
			{ threshold, rootMargin: '0px 0px -40px 0px' }
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [ref, threshold]);

	return visible;
}
