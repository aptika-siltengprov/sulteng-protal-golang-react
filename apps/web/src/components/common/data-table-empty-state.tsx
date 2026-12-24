import { TableCell, TableRow } from '@/components/ui/table';

interface DataTableEmptyStateProps {
	colSpan: number;
	message?: string;
}

export function DataTableEmptyState({
	colSpan,
	message = 'No results found.'
}: DataTableEmptyStateProps) {
	return (
		<TableRow>
			<TableCell colSpan={colSpan} className="text-muted-foreground h-28 text-center">
				{message}
			</TableCell>
		</TableRow>
	);
}
