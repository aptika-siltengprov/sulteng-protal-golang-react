import { format } from 'date-fns';

export function formatTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}
