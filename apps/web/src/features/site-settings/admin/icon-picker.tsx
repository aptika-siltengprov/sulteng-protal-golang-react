import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export interface IconPickerOption<T extends string> {
	value: T;
	label: string;
	icon: ReactNode;
}

interface IconPickerProps<T extends string> {
	label: string;
	value: T;
	options: readonly IconPickerOption<T>[];
	disabled?: boolean;
	error?: string;
	onChange: (value: T) => void;
}

export function IconPicker<T extends string>({
	label,
	value,
	options,
	disabled,
	error,
	onChange
}: IconPickerProps<T>) {
	const selected = options.find((option) => option.value === value);

	return (
		<div className="grid gap-2">
			<div className="flex items-center justify-between gap-2">
				<Label>{label}</Label>
				{selected ? <span className="text-muted-foreground text-xs">{selected.label}</span> : null}
			</div>
			<div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
				{options.map((option) => {
					const isSelected = option.value === value;
					return (
						<Button
							key={option.value}
							type="button"
							role="radio"
							aria-checked={isSelected}
							aria-label={option.label}
							title={option.label}
							variant={isSelected ? 'default' : 'outline'}
							size="icon"
							disabled={disabled}
							onClick={() => onChange(option.value)}
						>
							{option.icon}
						</Button>
					);
				})}
			</div>
			{error ? <p className="text-destructive text-xs font-medium">{error}</p> : null}
		</div>
	);
}
