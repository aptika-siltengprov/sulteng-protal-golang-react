import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Field as FieldLayout, FieldLabel } from '@/components/ui/field';
import { RadioGroupItem } from '@/components/ui/radio-group';
import type { FormFieldOption, GroupProps } from './form-field.types';

export function OptionLabel({ option }: { option: FormFieldOption }) {
	return (
		<>
			{option.label}
			{option.badge && <Badge variant="outline">{option.badge}</Badge>}
		</>
	);
}

export function ChoiceItem<T extends string>({
	option,
	id,
	name,
	disabled,
	required,
	group: props
}: {
	option: FormFieldOption<T>;
	id: string;
	name?: string;
	disabled?: boolean;
	required: boolean;
	group: GroupProps<T>;
}) {
	const inactive = disabled || option.disabled;
	return (
		<FieldLayout orientation="horizontal" data-disabled={inactive}>
			{props.type === 'radio' ? (
				<RadioGroupItem id={id} disabled={inactive} value={option.value} />
			) : (
				<Checkbox
					id={id}
					name={name}
					value={option.value}
					disabled={inactive}
					required={required}
					aria-required={undefined}
					checked={props.value.includes(option.value)}
					onCheckedChange={(checked) =>
						props.onValueChange(
							checked
								? [...props.value, option.value]
								: props.value.filter((value) => value !== option.value)
						)
					}
				/>
			)}
			<FieldLabel htmlFor={id}>
				<OptionLabel option={option} />
			</FieldLabel>
		</FieldLayout>
	);
}
