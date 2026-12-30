import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
	MAX_HOTLINES,
	MAX_TOP_BAR_HOTLINES,
	createItemId,
	moveItem,
	type EmergencyHotline
} from './model';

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
				<div className="flex items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Move hotline ${index + 1} up`}
						disabled={disabled || index === 0}
						onClick={() => onMove(-1)}
					>
						<RiArrowUpLine />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Move hotline ${index + 1} down`}
						disabled={disabled || index === total - 1}
						onClick={() => onMove(1)}
					>
						<RiArrowDownLine />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label={`Remove hotline ${index + 1}`}
						disabled={disabled || total <= 1}
						onClick={onRemove}
					>
						<RiDeleteBinLine />
					</Button>
				</div>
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
				showInTopBar: false,
				showInFooter: true,
				sortOrder: items.length
			}
		]);
	};

	const handleUpdate = (index: number, patch: Partial<EmergencyHotline>) => {
		onChange(items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
	};

	const handleMove = (index: number, direction: -1 | 1) => {
		onChange(moveItem(items, index, index + direction));
	};

	const handleRemove = (index: number) => {
		if (items.length <= 1) return;
		onChange(
			items.filter((_, idx) => idx !== index).map((item, idx) => ({ ...item, sortOrder: idx }))
		);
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
