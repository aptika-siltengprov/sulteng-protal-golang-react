import { type ColumnDef } from '@tanstack/react-table';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './data-table';

interface RowItem {
	id: string;
	name: string;
}

const columns: ColumnDef<RowItem>[] = [{ accessorKey: 'name', header: 'Name' }];

const rows: RowItem[] = Array.from({ length: 12 }, (_, idx) => ({
	id: String(idx + 1),
	name: `Item ${idx + 1}`
}));

describe('DataTable client pagination', () => {
	afterEach(() => {
		cleanup();
	});

	it('invokes onPageSizeChange in client mode when page size changes', async () => {
		const user = userEvent.setup();
		const onPageSizeChange = vi.fn();

		render(
			<DataTable
				columns={columns}
				data={rows}
				pageSize={10}
				pageSizeOptions={[10, 25]}
				onPageSizeChange={onPageSizeChange}
			/>
		);

		const selectTrigger = screen.getByRole('combobox', { name: 'Rows per page' });
		await user.click(selectTrigger);
		await user.click(await screen.findByRole('option', { name: '25 / page' }));

		expect(onPageSizeChange).toHaveBeenCalledWith(25);
		expect(screen.getByText('Item 12')).toBeInTheDocument();
	});
});
