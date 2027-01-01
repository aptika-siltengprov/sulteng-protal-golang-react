import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { AssetUploadInput, FormField, type UploadResponse } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { createAttachmentFile } from '../model';
import type { ArticleAttachmentFile, ArticleFileBlock, AttachmentFormat } from '../model.blocks';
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
	const matched = ATTACHMENT_FORMAT_OPTIONS.find((option) =>
		lower.endsWith(`.${option.value.toLowerCase()}`)
	);
	return matched?.value ?? null;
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

export function FileBlockEditor({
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
