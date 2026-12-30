import { RiAddLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SocialIconView } from '../icons';
import {
	MAX_SOCIAL_LINKS,
	SOCIAL_ICONS,
	SOCIAL_ICON_LABELS,
	SOCIAL_PLATFORMS,
	SOCIAL_PLATFORM_LABELS,
	createItemId,
	getDefaultSocialIcon,
	moveItem,
	removeListItem,
	updateListItem,
	type SocialIcon,
	type SocialLink,
	type SocialPlatform
} from '../model';
import { IconPicker, type IconPickerOption } from './icon-picker';
import { ListItemActions } from './list-item-actions';

const PLATFORM_OPTIONS = SOCIAL_PLATFORMS.map((platform) => ({
	value: platform,
	label: SOCIAL_PLATFORM_LABELS[platform]
}));

const SOCIAL_ICON_OPTIONS: readonly IconPickerOption<SocialIcon>[] = SOCIAL_ICONS.map((icon) => ({
	value: icon,
	label: SOCIAL_ICON_LABELS[icon],
	icon: <SocialIconView icon={icon} className="size-4" />
}));

interface SocialLinksEditorProps {
	items: SocialLink[];
	errors: Record<string, string>;
	disabled?: boolean;
	onChange: (items: SocialLink[]) => void;
}

interface SocialLinkRowProps {
	item: SocialLink;
	index: number;
	total: number;
	errors: Record<string, string>;
	disabled?: boolean;
	onUpdate: (patch: Partial<SocialLink>) => void;
	onMove: (direction: -1 | 1) => void;
	onRemove: () => void;
}

function SocialLinkRow({
	item,
	index,
	total,
	errors,
	disabled,
	onUpdate,
	onMove,
	onRemove
}: SocialLinkRowProps) {
	return (
		<div className="border-border grid gap-4 rounded-lg border p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-muted-foreground text-xs font-medium">Social link {index + 1}</p>
				<ListItemActions
					itemLabel="social link"
					index={index}
					total={total}
					disabled={disabled}
					onMove={onMove}
					onRemove={onRemove}
				/>
			</div>

			<div className="grid gap-4 sm:grid-cols-3">
				<FormField<SocialPlatform>
					type="select"
					clearable={false}
					label="Platform"
					required
					disabled={disabled}
					options={PLATFORM_OPTIONS}
					value={item.platform}
					error={errors[`socialLinks.${index}.platform`]}
					onValueChange={(value: SocialPlatform) => {
						const nextLabel =
							!item.label || item.label === SOCIAL_PLATFORM_LABELS[item.platform]
								? SOCIAL_PLATFORM_LABELS[value]
								: item.label;
						const nextIcon =
							!item.icon || item.icon === getDefaultSocialIcon(item.platform)
								? getDefaultSocialIcon(value)
								: item.icon;
						onUpdate({ platform: value, label: nextLabel, icon: nextIcon });
					}}
				/>
				<FormField
					label="Label"
					required
					disabled={disabled}
					value={item.label}
					placeholder="Instagram Resmi"
					error={errors[`socialLinks.${index}.label`]}
					onValueChange={(value) => onUpdate({ label: value })}
				/>
				<FormField
					type="url"
					label="URL"
					required
					disabled={disabled}
					value={item.url}
					placeholder="https://instagram.com/..."
					error={errors[`socialLinks.${index}.url`]}
					onValueChange={(value) => onUpdate({ url: value })}
				/>
			</div>

			<IconPicker<SocialIcon>
				label="Icon"
				value={item.icon ?? getDefaultSocialIcon(item.platform)}
				options={SOCIAL_ICON_OPTIONS}
				disabled={disabled}
				error={errors[`socialLinks.${index}.icon`]}
				onChange={(icon) => onUpdate({ icon })}
			/>
		</div>
	);
}

export function SocialLinksEditor({ items, errors, disabled, onChange }: SocialLinksEditorProps) {
	const handleAdd = () => {
		if (items.length >= MAX_SOCIAL_LINKS) return;
		onChange([
			...items,
			{
				id: createItemId('social'),
				platform: 'instagram',
				icon: 'instagram',
				label: SOCIAL_PLATFORM_LABELS.instagram,
				url: '',
				sortOrder: items.length
			}
		]);
	};

	const handleUpdate = (index: number, patch: Partial<SocialLink>) => {
		onChange(updateListItem(items, index, patch));
	};

	const handleMove = (index: number, direction: -1 | 1) => {
		onChange(moveItem(items, index, index + direction));
	};

	const handleRemove = (index: number) => {
		onChange(removeListItem(items, index));
	};

	return (
		<Card>
			<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
				<div className="space-y-1">
					<CardTitle>Social Links</CardTitle>
					<CardDescription>
						Optional official channels shown in the footer (max {MAX_SOCIAL_LINKS}). Links must use{' '}
						<code className="font-mono text-xs">https://</code>.
					</CardDescription>
				</div>
				<Button
					type="button"
					variant="secondary"
					disabled={disabled || items.length >= MAX_SOCIAL_LINKS}
					onClick={handleAdd}
				>
					<RiAddLine />
					Add link
				</Button>
			</CardHeader>
			<CardContent className="grid gap-4">
				{errors.socialLinks ? (
					<p className="text-destructive text-sm font-medium">{errors.socialLinks}</p>
				) : null}
				{items.length === 0 ? (
					<p className="text-muted-foreground text-sm">
						No social links configured. Empty social links are hidden in the public footer.
					</p>
				) : (
					items.map((item, index) => (
						<SocialLinkRow
							key={item.id}
							item={item}
							index={index}
							total={items.length}
							errors={errors}
							disabled={disabled}
							onUpdate={(patch) => handleUpdate(index, patch)}
							onMove={(dir) => handleMove(index, dir)}
							onRemove={() => handleRemove(index)}
						/>
					))
				)}
			</CardContent>
		</Card>
	);
}
