import * as React from 'react';

export function useDebouncedSearchParam<TSearch extends { search?: string; page?: number }>(
	searchValue: string | undefined,
	navigate: (opts: { search: (prev: TSearch) => TSearch }) => void,
	delayMs = 400
): [string, React.Dispatch<React.SetStateAction<string>>] {
	const [localSearch, setLocalSearch] = React.useState(searchValue ?? '');
	const [prevSearchValue, setPrevSearchValue] = React.useState(searchValue);
	const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

	if (searchValue !== prevSearchValue) {
		setPrevSearchValue(searchValue);
		setLocalSearch(searchValue ?? '');
	}

	React.useEffect(() => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}
		return () => {
			if (timerRef.current) {
				clearTimeout(timerRef.current);
				timerRef.current = null;
			}
		};
	}, [searchValue]);

	const handleChange: React.Dispatch<React.SetStateAction<string>> = React.useCallback(
		(action) => {
			const next = typeof action === 'function' ? action(localSearch) : action;
			setLocalSearch(next);

			if (timerRef.current) {
				clearTimeout(timerRef.current);
			}
			timerRef.current = setTimeout(() => {
				const normalizedSearch = next.trim() || undefined;
				if (normalizedSearch !== (searchValue?.trim() || undefined)) {
					navigate({
						search: (prev) => ({
							...prev,
							page: 1,
							search: normalizedSearch
						})
					});
				}
			}, delayMs);
		},
		[delayMs, localSearch, navigate, searchValue]
	);

	return [localSearch, handleChange];
}
