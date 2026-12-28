import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { OptionLabel } from './choice-item';
import type { ChoiceProps, ControlProps } from './form-field.types';

export function SelectControl<T extends string>({
	control,
	select: props
}: {
	control: ControlProps;
	select: Extract<ChoiceProps<T>, { type: 'select' }>;
}) {
	const { name, disabled, required, id, ...aria } = control;
	return (
		<Select<string>
			name={name}
			disabled={disabled}
			required={required}
			value={props.value || null}
			onValueChange={(next) => {
				const selected = props.options.find((option) => option.value === next);
				if (selected) props.onValueChange(selected.value);
				else if (props.clearable && next === null) props.onValueChange('');
			}}
		>
			<SelectTrigger id={id} {...aria} className="w-full">
				<SelectValue placeholder={props.placeholder}>
					{props.options.find((option) => option.value === props.value)?.label}
				</SelectValue>
			</SelectTrigger>
			<SelectContent>
				<SelectGroup>
					{props.clearable && <SelectItem value={null}>{props.placeholder ?? 'None'}</SelectItem>}
					{props.options.map((option) => (
						<SelectItem key={option.value} value={option.value} disabled={option.disabled}>
							<OptionLabel option={option} />
						</SelectItem>
					))}
				</SelectGroup>
			</SelectContent>
		</Select>
	);
}
