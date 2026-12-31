import { RiCloseLine, RiLoader4Line, RiUpload2Line } from '@remixicon/react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type UploadResponse = components['schemas']['UploadResponse'];
export type AssetUploadKind = 'image' | 'document';

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const DOCUMENT_MIME_TYPES = [
	'application/pdf',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	'text/csv',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'application/zip',
	'application/x-zip-compressed'
] as const;
const DOCUMENT_EXTENSIONS = ['.pdf', '.xlsx', '.csv', '.docx', '.zip'] as const;
const DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;

const ACCEPT_BY_KIND: Record<AssetUploadKind, string> = {
	image: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
	document:
		'application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/zip,.pdf,.xlsx,.csv,.docx,.zip'
};

function hasAllowedExtension(filename: string, extensions: readonly string[]): boolean {
	const lower = filename.toLowerCase();
	return extensions.some((ext) => lower.endsWith(ext));
}

function validateUploadFile(file: File, kind: AssetUploadKind): string | null {
	if (kind === 'image') {
		const validType =
			(IMAGE_MIME_TYPES as readonly string[]).includes(file.type) ||
			(file.type === '' && hasAllowedExtension(file.name, IMAGE_EXTENSIONS));
		if (!validType) {
			return 'Only JPEG, PNG, or WebP images are allowed.';
		}
		if (file.size > IMAGE_MAX_BYTES) {
			return 'Image must not exceed 5 MB.';
		}
		return null;
	}

	const validType =
		(DOCUMENT_MIME_TYPES as readonly string[]).includes(file.type) ||
		(file.type === '' && hasAllowedExtension(file.name, DOCUMENT_EXTENSIONS));
	if (!validType) {
		return 'Only PDF, XLSX, CSV, DOCX, or ZIP documents are allowed.';
	}
	if (file.size > DOCUMENT_MAX_BYTES) {
		return 'Document must not exceed 20 MB.';
	}
	return null;
}

function isPreviewableImageUrl(value: string): boolean {
	if (!value) return false;
	if (value.startsWith('/uploads/') && !value.includes('..')) return true;
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

export interface AssetUploadInputProps {
	id: string;
	label: string;
	kind: AssetUploadKind;
	value: string;
	onValueChange: (value: string) => void;
	onUploaded?: (response: UploadResponse) => void;
	uploadLabel?: string;
	placeholder?: string;
	description?: string;
	error?: string;
	disabled?: boolean;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

export function AssetUploadInput({
	id,
	label,
	kind,
	value,
	onValueChange,
	onUploaded,
	uploadLabel,
	placeholder,
	description,
	error,
	disabled = false,
	client = defaultApiClient,
	onSessionExpired
}: AssetUploadInputProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [uploading, setUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);

	const effectiveError = uploadError ?? error;
	const resolvedUploadLabel =
		uploadLabel ?? (kind === 'image' ? 'Upload image' : 'Upload document');
	const isBusy = disabled || uploading;

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) return;

		setUploadError(null);
		const validationError = validateUploadFile(file, kind);
		if (validationError) {
			setUploadError(validationError);
			return;
		}

		setUploading(true);
		try {
			const res = await client.POST('/uploads', {
				body: { file: file as unknown as string },
				bodySerializer: () => {
					const formData = new FormData();
					formData.append('file', file);
					return formData;
				}
			});

			if (res.error || !res.data) {
				if (res.response.status === 401) {
					onSessionExpired?.();
					return;
				}
				const problem = res.error as ProblemDetailsLike | undefined;
				setUploadError(extractProblemMessage(problem, 'Failed to upload file.'));
				return;
			}

			onValueChange(res.data.url);
			onUploaded?.(res.data);
		} catch {
			setUploadError('Unable to reach the server. Please try again.');
		} finally {
			setUploading(false);
		}
	};

	const showPreview = kind === 'image' && isPreviewableImageUrl(value.trim());

	return (
		<Field data-invalid={Boolean(effectiveError) || undefined}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
				<Input
					id={id}
					value={value}
					onChange={(e) => {
						if (uploadError) setUploadError(null);
						onValueChange(e.target.value);
					}}
					placeholder={placeholder}
					disabled={isBusy}
					aria-invalid={Boolean(effectiveError)}
					className="flex-1"
				/>
				<div className="flex shrink-0 items-center gap-2">
					<input
						ref={fileInputRef}
						type="file"
						accept={ACCEPT_BY_KIND[kind]}
						aria-label={resolvedUploadLabel}
						disabled={isBusy}
						onChange={(e) => void handleFileChange(e)}
						className="sr-only"
					/>
					<Button
						type="button"
						variant="outline"
						disabled={isBusy}
						onClick={() => fileInputRef.current?.click()}
					>
						{uploading ? <RiLoader4Line className="animate-spin" /> : <RiUpload2Line />}
						{uploading ? 'Uploading...' : kind === 'image' ? 'Upload' : 'Upload file'}
					</Button>
					{value ? (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label={`Clear ${label.toLowerCase()}`}
							disabled={isBusy}
							onClick={() => {
								setUploadError(null);
								onValueChange('');
							}}
						>
							<RiCloseLine />
						</Button>
					) : null}
				</div>
			</div>
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{effectiveError ? <FieldError>{effectiveError}</FieldError> : null}
			{showPreview ? (
				<div className="bg-muted/40 mt-2 overflow-hidden rounded-md border p-2">
					<img src={value.trim()} alt="" className="max-h-40 w-auto rounded object-cover" />
				</div>
			) : null}
		</Field>
	);
}
