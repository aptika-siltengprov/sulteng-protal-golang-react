import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { createTableColumn } from '../model';
import type { ArticleTableBlock, ArticleTableColumn } from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

const TABLE_ALIGN_OPTIONS: Array<{ value: 'left' | 'right' | 'center'; label: string }> = [
	{ value: 'left', label: 'Left' },
	{ value: 'center', label: 'Center' },
	{ value: 'right', label: 'Right' }
];

function TableColumnRow({
	prefix,
	index,
	column,
	canRemove,
	disabled,
	onChange,
	onRemove
}: {
	prefix: string;
	index: number;
	column: ArticleTableColumn;
	canRemove: boolean;
	disabled: boolean;
	onChange: (patch: Partial<ArticleTableColumn>) => void;
	onRemove: () => void;
}) {
	return (
		<div className="bg-muted/20 flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-end">
			<div className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_120px_auto] sm:items-end">
				<FormField
					id={`${prefix}-col-${index}-key`}
					label={`Column ${index + 1} key`}
					value={column.key}
					onValueChange={(value) => onChange({ key: value })}
					placeholder="col_key"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-col-${index}-label`}
					label={`Column ${index + 1} label`}
					value={column.label}
					onValueChange={(value) => onChange({ label: value })}
					placeholder="Column header"
					disabled={disabled}
				/>
				<FormField<'left' | 'right' | 'center'>
					id={`${prefix}-col-${index}-align`}
					label={`Column ${index + 1} align`}
					type="select"
					options={TABLE_ALIGN_OPTIONS}
					value={column.align ?? 'left'}
					onValueChange={(value: 'left' | 'right' | 'center') => onChange({ align: value })}
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-col-${index}-numeric`}
					label={`Column ${index + 1} numeric`}
					type="switch"
					checked={Boolean(column.numeric)}
					onCheckedChange={(checked) => onChange({ numeric: checked })}
					disabled={disabled}
				/>
			</div>
			{canRemove ? (
				<Button
					type="button"
					variant="ghost"
					size="icon"
					aria-label={`Remove column ${index + 1}`}
					disabled={disabled}
					onClick={onRemove}
				>
					<RiDeleteBinLine />
				</Button>
			) : null}
		</div>
	);
}

function TableRowCard({
	prefix,
	rowIndex,
	columns,
	row,
	canRemove,
	disabled,
	onCellChange,
	onRemove
}: {
	prefix: string;
	rowIndex: number;
	columns: readonly ArticleTableColumn[];
	row: Record<string, string>;
	canRemove: boolean;
	disabled: boolean;
	onCellChange: (key: string, value: string) => void;
	onRemove: () => void;
}) {
	return (
		<div className="bg-muted/20 space-y-2 rounded-md border p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs font-medium">Row {rowIndex + 1}</span>
				{canRemove ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Remove row ${rowIndex + 1}`}
						disabled={disabled}
						onClick={onRemove}
					>
						<RiDeleteBinLine />
					</Button>
				) : null}
			</div>
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{columns.map((col, colIdx) => (
					<FormField
						key={colIdx}
						id={`${prefix}-row-${rowIndex}-col-${colIdx}`}
						label={`Row ${rowIndex + 1} ${col.label || col.key}`}
						value={row[col.key] ?? ''}
						onValueChange={(value) => onCellChange(col.key, value)}
						disabled={disabled}
					/>
				))}
			</div>
		</div>
	);
}

export function TableBlockEditor({
	block,
	disabled,
	errors,
	onChange
}: {
	block: ArticleTableBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	onChange: (next: ArticleTableBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const columns = block.columns.length > 0 ? block.columns : [createTableColumn(1)];
	const rows = block.rows.length > 0 ? block.rows : [{}];

	const updateColumn = (index: number, patch: Partial<ArticleTableColumn>) => {
		const prevCol = columns[index];
		const nextColumns = columns.map((col, i) => (i === index ? { ...col, ...patch } : col));
		if (prevCol && patch.key !== undefined && patch.key !== prevCol.key) {
			const remapRow = (row: Record<string, string>) => {
				const copy = { ...row };
				const val = copy[prevCol.key] ?? '';
				delete copy[prevCol.key];
				copy[patch.key!] = val;
				return copy;
			};
			onChange({
				...block,
				columns: nextColumns,
				rows: rows.map(remapRow),
				...(block.footerRow ? { footerRow: remapRow(block.footerRow) } : {})
			});
			return;
		}
		onChange({ ...block, columns: nextColumns });
	};

	const removeColumn = (index: number) => {
		const removed = columns[index];
		const nextColumns = columns.filter((_, i) => i !== index);
		if (removed) {
			const stripKey = (row: Record<string, string>) => {
				const copy = { ...row };
				delete copy[removed.key];
				return copy;
			};
			onChange({
				...block,
				columns: nextColumns,
				rows: rows.map(stripKey),
				...(block.footerRow ? { footerRow: stripKey(block.footerRow) } : {})
			});
			return;
		}
		onChange({ ...block, columns: nextColumns });
	};

	const updateRowCell = (rowIndex: number, key: string, value: string) => {
		const nextRows = rows.map((row, i) => (i === rowIndex ? { ...row, [key]: value } : row));
		onChange({ ...block, rows: nextRows });
	};

	const removeRow = (rowIndex: number) => {
		const nextRows = rows.filter((_, i) => i !== rowIndex);
		onChange({ ...block, rows: nextRows.length > 0 ? nextRows : [{}] });
	};

	const hasFooter = Boolean(block.footerRow);

	return (
		<div className="space-y-5">
			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					id={`${prefix}-title`}
					label="Table title"
					value={block.title}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="Data table heading"
					disabled={disabled}
					error={errors.title}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="Table subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
			</div>

			<div className="space-y-3">
				<div className="text-sm font-medium">Columns</div>
				{columns.map((column, index) => (
					<TableColumnRow
						key={index}
						prefix={prefix}
						index={index}
						column={column}
						canRemove={columns.length > 1}
						disabled={disabled}
						onChange={(patch) => updateColumn(index, patch)}
						onRemove={() => removeColumn(index)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() =>
						onChange({ ...block, columns: [...columns, createTableColumn(columns.length + 1)] })
					}
				>
					<RiAddLine />
					Add column
				</Button>
			</div>

			<div className="space-y-3">
				<div className="text-sm font-medium">Rows</div>
				{rows.map((row, rowIndex) => (
					<TableRowCard
						key={rowIndex}
						prefix={prefix}
						rowIndex={rowIndex}
						columns={columns}
						row={row}
						canRemove={rows.length > 1}
						disabled={disabled}
						onCellChange={(key, value) => updateRowCell(rowIndex, key, value)}
						onRemove={() => removeRow(rowIndex)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, rows: [...rows, {}] })}
				>
					<RiAddLine />
					Add row
				</Button>
			</div>

			<div className="space-y-3">
				<FormField
					id={`${prefix}-has-footer`}
					label="Include footer row"
					type="switch"
					checked={hasFooter}
					onCheckedChange={(checked) =>
						onChange({
							...block,
							footerRow: checked
								? Object.fromEntries(columns.map((col) => [col.key, '']))
								: undefined
						})
					}
					disabled={disabled}
				/>
				{hasFooter ? (
					<div className="bg-muted/20 grid gap-3 rounded-md border p-3 sm:grid-cols-2 lg:grid-cols-3">
						{columns.map((col, colIdx) => (
							<FormField
								key={colIdx}
								id={`${prefix}-footer-col-${colIdx}`}
								label={`Footer ${col.label || col.key}`}
								value={block.footerRow?.[col.key] ?? ''}
								onValueChange={(value) =>
									onChange({
										...block,
										footerRow: { ...(block.footerRow ?? {}), [col.key]: value }
									})
								}
								disabled={disabled}
							/>
						))}
					</div>
				) : null}
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					id={`${prefix}-source-note`}
					label="Source note"
					value={block.sourceNote ?? ''}
					onValueChange={(value) => onChange({ ...block, sourceNote: value })}
					placeholder="e.g. Sumber: BPKAD Sulteng"
					disabled={disabled}
				/>
				<FormField
					id={`${prefix}-csv-name`}
					label="CSV export filename"
					value={block.downloadableCsvName ?? ''}
					onValueChange={(value) => onChange({ ...block, downloadableCsvName: value })}
					placeholder="e.g. realisasi-2026.csv"
					disabled={disabled}
				/>
			</div>
		</div>
	);
}
