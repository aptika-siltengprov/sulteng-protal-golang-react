import { RiAddLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HotlineIconView } from '../icons';
import {
	DEFAULT_HOTLINE_ICON,
	HOTLINE_ICONS,
	HOTLINE_ICON_LABELS,
	MAX_HOTLINES,
	MAX_TOP_BAR_HOTLINES,
	createItemId,
	moveItem,
	removeListItem,
	updateListItem,
	type EmergencyHotline,
	type HotlineIcon
} from '../model';
import { IconPicker, type IconPickerOption } from './icon-picker';
import { ListItemActions } from './list-item-actions';

const HOTLINE_ICON_OPTIONS: readonly IconPickerOption<HotlineIcon>[] = HOTLINE_ICONS.map(
	(icon) => ({
		value: icon,
		label: HOTLINE_ICON_LABELS[icon],
		icon: <HotlineIconView icon={icon} className="size-4" />
	})
);

interface HotlinesEditorProps {
	items: EmergencyHotline[];
	errors: Record<string, string>;
	disabled?: boolean;
	onChange: (items: EmergencyHotline[]) => void;
}

interface HotlineRowProps {
	item: EmergencyHotline;
	index: number;
	total: number;
	topBarCount: number;
	errors: Record<string, string>;
	disabled?: boolean;
	onUpdate: (patch: Partial<EmergencyHotline>) => void;
	onMove: (direction: -1 | 1) => void;
	onRemove: () => void;
}

function HotlineRow({
	item,
	index,
	total,
	topBarCount,
	errors,
	disabled,
	onUpdate,
	onMove,
	onRemove
}: HotlineRowProps) {
	const topBarLimitReached = !item.showInTopBar && topBarCount >= MAX_TOP_BAR_HOTLINES;

	return (
		<div className="border-border grid gap-4 rounded-lg border p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-muted-foreground text-xs font-medium">Hotline {index + 1}</p>
				<ListItemActions
					itemLabel="hotline"
					index={index}
					total={total}
					disabled={disabled}
					disableRemove={total <= 1}
					onMove={onMove}
					onRemove={onRemove}
				/>
			</div>

			<div className="grid gap-4 sm:grid-cols-3">
				<FormField
					label="Label"
					required
					disabled={disabled}
					value={item.label}
					placeholder="Darurat Terpadu"
					error={errors[`hotlines.${index}.label`]}
					onValueChange={(value) => onUpdate({ label: value })}
				/>
				<FormField
					label="Short label"
					required
					disabled={disabled}
					value={item.shortLabel}
					placeholder="Darurat"
					error={errors[`hotlines.${index}.shortLabel`]}
					onValueChange={(value) => onUpdate({ shortLabel: value })}
				/>
				<FormField
					type="tel"
					label="Number"
					required
					disabled={disabled}
					value={item.number}
					placeholder="112"
					error={errors[`hotlines.${index}.number`]}
					onValueChange={(value) => onUpdate({ number: value })}
				/>
			</div>

			<FormField
				label="Note"
				optional
				disabled={disabled}
				value={item.note}
				placeholder="Gratis 24 Jam · Bencana, Damkar, Evakuasi"
				error={errors[`hotlines.${index}.note`]}
				onValueChange={(value) => onUpdate({ note: value })}
			/>

			<IconPicker<HotlineIcon>
				label="Icon"
				value={item.icon ?? DEFAULT_HOTLINE_ICON}
				options={HOTLINE_ICON_OPTIONS}
				disabled={disabled}
				error={errors[`hotlines.${index}.icon`]}
				onChange={(icon) => onUpdate({ icon })}
			/>

			<div className="flex flex-wrap gap-6">
				<FormField
					type="switch"
					label="Show in top bar"
					disabled={disabled || topBarLimitReached}
					checked={item.showInTopBar}
					description={
						topBarLimitReached ? `Maximum ${MAX_TOP_BAR_HOTLINES} in top bar.` : undefined
					}
					onCheckedChange={(checked) => onUpdate({ showInTopBar: checked })}
				/>
				<FormField
					type="switch"
					label="Show in footer"
					disabled={disabled}
					checked={item.showInFooter}
					onCheckedChange={(checked) => onUpdate({ showInFooter: checked })}
				/>
			</div>
		</div>
	);
}

export function HotlinesEditor({ items, errors, disabled, onChange }: HotlinesEditorProps) {
	const topBarCount = items.filter((item) => item.showInTopBar).length;

	const handleAdd = () => {
		if (items.length >= MAX_HOTLINES) return;
		onChange([
			...items,
			{
				id: createItemId('hotline'),
				label: '',
				shortLabel: '',
				number: '',
				note: '',
				icon: DEFAULT_HOTLINE_ICON,
				showInTopBar: false,
				showInFooter: true,
				sortOrder: items.length
			}
		]);
	};

	const handleUpdate = (index: number, patch: Partial<EmergencyHotline>) => {
		onChange(updateListItem(items, index, patch));
	};

	const handleMove = (index: number, direction: -1 | 1) => {
		onChange(moveItem(items, index, index + direction));
	};

	const handleRemove = (index: number) => {
		if (items.length <= 1) return;
		onChange(removeListItem(items, index));
	};

	return (
		<Card>
			<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
				<div className="space-y-1">
					<CardTitle>Emergency Hotlines</CardTitle>
					<CardDescription>
						At least 1 hotline is required (max {MAX_HOTLINES}). Up to {MAX_TOP_BAR_HOTLINES}{' '}
						hotlines can appear as clickable links in the top bar ({topBarCount}/
						{MAX_TOP_BAR_HOTLINES} selected).
					</CardDescription>
				</div>
				<Button
					type="button"
					variant="secondary"
					disabled={disabled || items.length >= MAX_HOTLINES}
					onClick={handleAdd}
				>
					<RiAddLine />
					Add hotline
				</Button>
			</CardHeader>
			<CardContent className="grid gap-4">
				{errors.hotlines ? (
					<p className="text-destructive text-sm font-medium">{errors.hotlines}</p>
				) : null}
				{items.map((item, index) => (
					<HotlineRow
						key={item.id}
						item={item}
						index={index}
						total={items.length}
						topBarCount={topBarCount}
						errors={errors}
						disabled={disabled}
						onUpdate={(patch) => handleUpdate(index, patch)}
						onMove={(dir) => handleMove(index, dir)}
						onRemove={() => handleRemove(index)}
					/>
				))}
			</CardContent>
		</Card>
	);
}
