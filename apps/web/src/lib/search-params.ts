export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];

export function asOptionalInt(value: unknown): number | undefined {
	const n = Number(value);
	return Number.isFinite(n) && n >= 1 ? Math.floor(n) : undefined;
}

export function asOptionalString(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : undefined;
}

export function asOptionalEnum<T extends string>(
	value: unknown,
	allowed: readonly T[]
): T | undefined {
	if (typeof value === 'string' && (allowed as readonly string[]).includes(value)) {
		return value as T;
	}
	return undefined;
}

export function asPageSize(
	value: unknown,
	allowed: readonly number[] = PAGE_SIZE_OPTIONS
): number | undefined {
	const size = asOptionalInt(value);
	return size && allowed.includes(size) ? size : undefined;
}
