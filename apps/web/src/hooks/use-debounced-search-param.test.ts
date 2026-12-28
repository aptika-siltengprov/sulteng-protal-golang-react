import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedSearchParam } from './use-debounced-search-param';

describe('useDebouncedSearchParam', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it('cancels a pending draft timer when URL search changes (history wins)', () => {
		vi.useFakeTimers();
		const navigate = vi.fn();

		const { result, rerender } = renderHook(
			({ search }: { search?: string }) => useDebouncedSearchParam(search, navigate, 400),
			{ initialProps: { search: 'initial' } }
		);

		act(() => {
			result.current[1]('draft-query');
		});
		expect(result.current[0]).toBe('draft-query');

		rerender({ search: 'previous-history' });
		expect(result.current[0]).toBe('previous-history');

		act(() => {
			vi.advanceTimersByTime(500);
		});

		expect(navigate).not.toHaveBeenCalled();
	});

	it('debounces normal typing and navigates with page 1', () => {
		vi.useFakeTimers();
		const navigate = vi.fn();

		const { result } = renderHook(
			({ search }: { search?: string }) => useDebouncedSearchParam(search, navigate, 300),
			{ initialProps: { search: undefined } }
		);

		act(() => {
			result.current[1]('hello');
		});
		expect(navigate).not.toHaveBeenCalled();

		act(() => {
			vi.advanceTimersByTime(300);
		});

		expect(navigate).toHaveBeenCalledTimes(1);
		const call = navigate.mock.calls[0]?.[0];
		expect(call?.search({ page: 3, search: undefined })).toEqual({ page: 1, search: 'hello' });
	});
});
