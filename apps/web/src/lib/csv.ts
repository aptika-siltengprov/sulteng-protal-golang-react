function escapeCsvCell(value: string): string {
	if (/[",\n\r]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`;
	}
	return value;
}

export function generateCsvContent(headers: readonly string[], rows: readonly string[][]): string {
	const headerLine = headers.map(escapeCsvCell).join(',');
	const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
	return [headerLine, ...bodyLines].join('\n');
}
