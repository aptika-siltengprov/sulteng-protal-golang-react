import { RiDeleteBinLine } from '@remixicon/react';
import { AssetUploadInput, FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { ArticleMediaImage, MediaOrientation } from '../model.blocks';

export const ORIENTATION_OPTIONS: Array<{ value: MediaOrientation; label: string }> = [
	{ value: 'landscape', label: 'Landscape' },
	{ value: 'portrait', label: 'Portrait' },
	{ value: 'square', label: 'Square' }
];

export function MediaImageItemCard({
	idPrefix,
	itemLabel,
	index,
	item,
	canRemove,
	disabled,
	client,
	onSessionExpired,
	onChange,
	onRemove
}: {
	idPrefix: string;
	itemLabel: string;
	index: number;
	item: ArticleMediaImage;
	canRemove: boolean;
	disabled: boolean;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onChange: (patch: Partial<ArticleMediaImage>) => void;
	onRemove: () => void;
}) {
	const label = `${itemLabel} ${index + 1}`;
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

			<AssetUploadInput
				id={`${idPrefix}-${index}-src`}
				label={`${label} URL`}
				uploadLabel={`Upload ${label.toLowerCase()}`}
				kind="image"
				value={item.src}
				onValueChange={(value) => onChange({ src: value })}
				placeholder="https://example.go.id/images/photo.jpg"
				disabled={disabled}
				client={client}
				onSessionExpired={onSessionExpired}
			/>

			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id={`${idPrefix}-${index}-alt`}
					label={`${label} alt`}
					value={item.alt}
					onValueChange={(value) => onChange({ alt: value })}
					placeholder="Describe the image"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-caption`}
					label={`${label} caption`}
					value={item.caption ?? ''}
					onValueChange={(value) => onChange({ caption: value })}
					placeholder="Optional caption"
					disabled={disabled}
				/>
			</div>

			<div className="grid gap-3 sm:grid-cols-3">
				<FormField<MediaOrientation>
					id={`${idPrefix}-${index}-orientation`}
					label={`${label} orientation`}
					type="select"
					options={ORIENTATION_OPTIONS}
					value={item.orientation}
					onValueChange={(value: MediaOrientation) => onChange({ orientation: value })}
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-figure`}
					label={`${label} figure label`}
					value={item.figureLabel ?? ''}
					onValueChange={(value) => onChange({ figureLabel: value })}
					placeholder="Optional"
					disabled={disabled}
				/>
				<FormField
					id={`${idPrefix}-${index}-credit`}
					label={`${label} credit`}
					value={item.credit ?? ''}
					onValueChange={(value) => onChange({ credit: value })}
					placeholder="Optional"
					disabled={disabled}
				/>
			</div>
		</div>
	);
}
