import { cn } from 'cn';
import { FieldDescription } from '@/components/ui/field';
import { RadioGroup } from '@/components/ui/radio-group';
import { ChoiceItem } from './choice-item';
import type { ControlProps, GroupProps } from './form-field.types';

export function ChoiceGroupControl<T extends string>({
	control,
	group: props
}: {
	control: ControlProps;
	group: GroupProps<T>;
}) {
	const { id, name, disabled, required } = control;
	const legendId = id + '-legend';
	// Native required applies to individual checkboxes, so use one enabled input only while the group is empty.
	const validationTarget =
		props.type === 'checkbox-group' &&
		required &&
		!disabled &&
		!props.options.some((option) => !option.disabled && props.value.includes(option.value))
			? props.options.find((option) => !option.disabled)
			: undefined;
	const options = props.options.map((option, index) => (
		<ChoiceItem
			key={option.value}
			id={id + '-' + index}
			name={name}
			disabled={disabled}
			option={option}
			required={option === validationTarget}
			group={props}
		/>
	));
	if (props.type === 'radio') {
		return (
			<RadioGroup
				{...control}
				aria-labelledby={legendId}
				aria-orientation={props.orientation}
				value={props.value}
				onValueChange={(next) => props.onValueChange(next)}
				className={cn(props.orientation === 'horizontal' && 'flex flex-wrap *:w-auto')}
			>
				{options}
			</RadioGroup>
		);
	}
	return options.length ? (
		<div
			id={id}
			className={cn(
				'grid gap-2',
				props.columns === 2 && 'sm:grid-cols-2',
				props.columns === 3 && 'sm:grid-cols-2 md:grid-cols-3'
			)}
		>
			{options}
		</div>
	) : (
		<FieldDescription>{props.emptyMessage ?? 'No options available.'}</FieldDescription>
	);
}
