import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { FieldDescription } from '@/components/ui/field';
import type { ControlProps, FormFieldOption } from './form-field.types';

interface ChipGroupProps<T extends string> {
	options: readonly FormFieldOption<T>[];
	emptyMessage?: string;
	value: readonly T[];
	onValueChange: (value: T[]) => void;
}

export function ChipGroupControl<T extends string>({
	control,
	group
}: {
	control: ControlProps;
	group: ChipGroupProps<T>;
}) {
	if (!group.options.length) {
		return <FieldDescription>{group.emptyMessage ?? 'No options available.'}</FieldDescription>;
	}

	const toggle = (value: T) => {
		const next = group.value.includes(value)
			? group.value.filter((item) => item !== value)
			: [...group.value, value];
		group.onValueChange(next);
	};

	return (
		<div id={control.id} className="flex flex-wrap gap-1.5">
			{group.options.map((option) => {
				const selected = group.value.includes(option.value);
				const disabled = Boolean(control.disabled || option.disabled);
				return (
					<button
						key={option.value}
						type="button"
						aria-pressed={selected}
						disabled={disabled}
						onClick={() => toggle(option.value)}
						className={cn(
							'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
							'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
							'disabled:pointer-events-none disabled:opacity-50',
							selected
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border bg-background text-foreground hover:bg-muted'
						)}
					>
						<span>{option.label}</span>
						{option.badge ? (
							<Badge
								variant={selected ? 'secondary' : 'outline'}
								className="px-1.5 py-0 text-[10px] leading-4"
							>
								{option.badge}
							</Badge>
						) : null}
					</button>
				);
			})}
		</div>
	);
}
