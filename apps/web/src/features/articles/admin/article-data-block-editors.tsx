import { RiAddLine, RiCloseLine, RiDeleteBinLine } from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { AssetUploadInput, FormField, type UploadResponse } from '@/components/common/forms';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { listEventsQueryOptions, type PortalEvent } from '@/features/events';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { createAttachmentFile, createTableColumn, type DataArticleBlock } from '../model';
import type {
	ArticleAttachmentFile,
	ArticleEventBlock,
	ArticleFileBlock,
	ArticleTableBlock,
	ArticleTableColumn,
	AttachmentFormat
} from '../model.blocks';
import type { BlockFieldErrors } from './article-editorial-block-editors';

const ATTACHMENT_FORMAT_OPTIONS: Array<{ value: AttachmentFormat; label: string }> = [
	{ value: 'PDF', label: 'PDF' },
	{ value: 'XLSX', label: 'XLSX' },
	{ value: 'CSV', label: 'CSV' },
	{ value: 'DOCX', label: 'DOCX' },
	{ value: 'ZIP', label: 'ZIP' }
];

function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function inferFormatFromFilename(filename: string): AttachmentFormat | null {
	const lower = filename.toLowerCase();
	if (lower.endsWith('.pdf')) return 'PDF';
	if (lower.endsWith('.xlsx')) return 'XLSX';
	if (lower.endsWith('.csv')) return 'CSV';
	if (lower.endsWith('.docx')) return 'DOCX';
	if (lower.endsWith('.zip')) return 'ZIP';
	return null;
}

export interface DataBlockEditorProps {
	block: DataArticleBlock;
	disabled: boolean;
	errors?: BlockFieldErrors;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: DataArticleBlock) => void;
}

const TABLE_ALIGN_OPTIONS: Array<{ value: 'left' | 'right' | 'center'; label: string }> = [
	{ value: 'left', label: 'Left' },
	{ value: 'center', label: 'Center' },
	{ value: 'right', label: 'Right' }
];

export function DataBlockEditor({
	block,
	disabled,
	errors = {},
	client = defaultApiClient,
	onSessionExpired,
	onChange
}: DataBlockEditorProps) {
	switch (block.type) {
		case 'file':
			return (
				<FileBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onSessionExpired={onSessionExpired}
					onChange={onChange}
				/>
			);
		case 'table':
			return (
				<TableBlockEditor block={block} disabled={disabled} errors={errors} onChange={onChange} />
			);
		case 'event':
			return (
				<EventBlockEditor
					block={block}
					disabled={disabled}
					errors={errors}
					client={client}
					onChange={onChange}
				/>
			);
	}
}

function AttachmentFileItemCard({
	idPrefix,
	index,
	file,
	canRemove,
	disabled,
	client,
	onSessionExpired,
	onChange,
	onRemove
}: {
	idPrefix: string;
	index: number;
	file: ArticleAttachmentFile;
	canRemove: boolean;
	disabled: boolean;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (patch: Partial<ArticleAttachmentFile>) => void;
	onRemove: () => void;
}) {
	const label = `File ${index + 1}`;
	const handleUploaded = (response: UploadResponse) => {
		const inferredFormat = inferFormatFromFilename(response.filename);
		onChange({
			downloadUrl: response.url,
			downloadFilename: file.downloadFilename || response.filename,
			sizeLabel: file.sizeLabel || formatFileSize(response.size),
			...(inferredFormat ? { format: inferredFormat } : {})
		});
	};

	return (
		<div className="bg-muted/20 space-y-3 rounded-md border p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs font-medium">{label}</span>
				{canRemove ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Remove ${label.toLowerCase()}`}
						disabled={disabled}
						onClick={onRemove}
					>
						<RiDeleteBinLine />
					</Button>
				) : null}
			</div>

			<div className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)_120px]">
				<FormField
					id={`${idPrefix}-${index}-code`}
					label={`${label} code`}
					value={file.code}
					onValueChange={(value) => onChange({ code: value })}
					placeholder="SK-01/2026"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-title`}
					label={`${label} title`}
					value={file.title}
					onValueChange={(value) => onChange({ title: value })}
					placeholder="Document title"
					disabled={disabled}
				/>
				<FormField<AttachmentFormat>
					id={`${idPrefix}-${index}-format`}
					label={`${label} format`}
					type="select"
					options={ATTACHMENT_FORMAT_OPTIONS}
					value={file.format}
					onValueChange={(value: AttachmentFormat) => onChange({ format: value })}
					disabled={disabled}
				/>
			</div>

			<AssetUploadInput
				id={`${idPrefix}-${index}-download-url`}
				label={`${label} document URL`}
				uploadLabel={`Upload ${label.toLowerCase()} document`}
				kind="document"
				value={file.downloadUrl ?? ''}
				onValueChange={(value) => onChange({ downloadUrl: value })}
				onUploaded={handleUploaded}
				placeholder="https://example.go.id/docs/file.pdf"
				description="Upload a PDF, XLSX, CSV, DOCX, or ZIP (max 20 MB) or paste an external URL."
				disabled={disabled}
				client={client}
				onSessionExpired={onSessionExpired}
			/>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<FormField
					id={`${idPrefix}-${index}-size`}
					label={`${label} size label`}
					value={file.sizeLabel}
					onValueChange={(value) => onChange({ sizeLabel: value })}
					placeholder="2.4 MB"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-updated`}
					label={`${label} updated date`}
					value={file.updatedAt}
					onValueChange={(value) => onChange({ updatedAt: value })}
					placeholder="2026-12-01"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-unit`}
					label={`${label} unit`}
					value={file.unit}
					onValueChange={(value) => onChange({ unit: value })}
					placeholder="Publishing unit"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-filename`}
					label={`${label} filename`}
					value={file.downloadFilename}
					onValueChange={(value) => onChange({ downloadFilename: value })}
					placeholder="document.pdf"
					disabled={disabled}
				/>
			</div>

			<FormField
				id={`${idPrefix}-${index}-summary`}
				label={`${label} summary`}
				type="textarea"
				rows={2}
				value={file.summary}
				onValueChange={(value) => onChange({ summary: value })}
				placeholder="Brief summary of the attachment"
				disabled={disabled}
			/>
		</div>
	);
}

function FileBlockEditor({
	block,
	disabled,
	errors,
	client,
	onSessionExpired,
	onChange
}: {
	block: ArticleFileBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (next: ArticleFileBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const files = block.files.length > 0 ? block.files : [createAttachmentFile()];

	const updateFile = (index: number, patch: Partial<ArticleAttachmentFile>) => {
		const next = files.map((file, i) => (i === index ? { ...file, ...patch } : file));
		onChange({ ...block, files: next });
	};

	const removeFile = (index: number) => {
		const next = files.filter((_, i) => i !== index);
		onChange({ ...block, files: next.length > 0 ? next : [createAttachmentFile()] });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					id={`${prefix}-title`}
					label="File section title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="Optional attachments heading"
					disabled={disabled}
					error={errors.files}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="File section subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
			</div>

			<div className="space-y-3">
				{files.map((file, index) => (
					<AttachmentFileItemCard
						key={file.id}
						idPrefix={`${prefix}-file`}
						index={index}
						file={file}
						canRemove={files.length > 1}
						disabled={disabled}
						client={client}
						onSessionExpired={onSessionExpired}
						onChange={(patch) => updateFile(index, patch)}
						onRemove={() => removeFile(index)}
					/>
				))}
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={disabled}
					onClick={() => onChange({ ...block, files: [...files, createAttachmentFile()] })}
				>
					<RiAddLine />
					Add file
				</Button>
			</div>
		</div>
	);
}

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

function TableBlockEditor({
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

const EVENT_LAYOUT_OPTIONS: Array<{ value: 'featured' | 'compact'; label: string }> = [
	{ value: 'featured', label: 'Featured' },
	{ value: 'compact', label: 'Compact' }
];

function EventSearchResultItem({
	event,
	disabled,
	onAdd
}: {
	event: PortalEvent;
	disabled: boolean;
	onAdd: () => void;
}) {
	return (
		<div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
			<div className="min-w-0">
				<div className="truncate font-medium">{event.title}</div>
				<div className="text-muted-foreground truncate text-xs">
					{event.venueName || event.attendanceMode} · {event.status}
				</div>
			</div>
			<Button
				type="button"
				variant="outline"
				size="sm"
				aria-label={`Add ${event.title}`}
				disabled={disabled}
				onClick={onAdd}
			>
				<RiAddLine />
				Add
			</Button>
		</div>
	);
}

function EventBlockEditor({
	block,
	disabled,
	errors,
	client,
	onChange
}: {
	block: ArticleEventBlock;
	disabled: boolean;
	errors: BlockFieldErrors;
	client: typeof defaultApiClient;
	onChange: (next: ArticleEventBlock) => void;
}) {
	const prefix = `block-${block.id}`;
	const [search, setSearch] = useState('');
	const [cachedLabels, setCachedLabels] = useState<Record<string, string>>({});

	const eventsQuery = useQuery(
		listEventsQueryOptions(
			{
				search: search.trim() || undefined,
				archived: false,
				page: 1,
				pageSize: 20
			},
			client
		)
	);

	const availableEvents = (eventsQuery.data?.items ?? []).filter(
		(event) => !block.eventIds.includes(event.id)
	);
	const eventsById = new Map((eventsQuery.data?.items ?? []).map((event) => [event.id, event]));

	const handleAddEvent = (event: PortalEvent) => {
		if (block.eventIds.includes(event.id)) return;
		setCachedLabels((prev) => ({ ...prev, [event.id]: event.title }));
		onChange({ ...block, eventIds: [...block.eventIds, event.id] });
	};

	const handleRemoveEvent = (eventId: string) => {
		onChange({ ...block, eventIds: block.eventIds.filter((id) => id !== eventId) });
	};

	return (
		<div className="space-y-4">
			<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px]">
				<FormField
					id={`${prefix}-title`}
					label="Event section title"
					value={block.title ?? ''}
					onValueChange={(value) => onChange({ ...block, title: value })}
					placeholder="e.g. Agenda Terkait"
					disabled={disabled}
					error={errors.eventIds}
				/>
				<FormField
					id={`${prefix}-subtitle`}
					label="Event section subtitle"
					value={block.subtitle ?? ''}
					onValueChange={(value) => onChange({ ...block, subtitle: value })}
					placeholder="Optional subtitle"
					disabled={disabled}
				/>
				<FormField<'featured' | 'compact'>
					id={`${prefix}-layout`}
					label="Event layout"
					type="select"
					options={EVENT_LAYOUT_OPTIONS}
					value={block.layout ?? 'featured'}
					onValueChange={(value: 'featured' | 'compact') => onChange({ ...block, layout: value })}
					disabled={disabled}
				/>
			</div>

			{block.eventIds.length > 0 ? (
				<div className="space-y-2">
					<div className="text-xs font-medium">Selected events ({block.eventIds.length})</div>
					<div className="flex flex-wrap gap-2">
						{block.eventIds.map((eventId) => {
							const label = cachedLabels[eventId] ?? eventsById.get(eventId)?.title ?? eventId;
							return (
								<Badge key={eventId} variant="secondary" className="gap-1 pr-1">
									<span>{label}</span>
									<Button
										type="button"
										variant="ghost"
										size="icon-xs"
										aria-label={`Remove ${label}`}
										disabled={disabled}
										onClick={() => handleRemoveEvent(eventId)}
									>
										<RiCloseLine />
									</Button>
								</Badge>
							);
						})}
					</div>
				</div>
			) : null}

			<FormField
				id={`${prefix}-event-search`}
				label="Search events"
				value={search}
				onValueChange={setSearch}
				placeholder="Type event title to filter..."
				disabled={disabled}
			/>

			<div className="max-h-56 divide-y overflow-y-auto rounded-md border">
				{eventsQuery.isPending ? (
					<div className="text-muted-foreground p-3 text-xs">Loading events...</div>
				) : eventsQuery.isError ? (
					<div className="text-destructive p-3 text-xs">{eventsQuery.error.message}</div>
				) : availableEvents.length === 0 ? (
					<div className="text-muted-foreground p-3 text-xs">No matching events found.</div>
				) : (
					availableEvents.map((event) => (
						<EventSearchResultItem
							key={event.id}
							event={event}
							disabled={disabled}
							onAdd={() => handleAddEvent(event)}
						/>
					))
				)}
			</div>
		</div>
	);
}
