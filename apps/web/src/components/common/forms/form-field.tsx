import { useId } from 'react';
import { RiAlertLine } from '@remixicon/react';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Field as FieldLayout,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet
} from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { ChipGroupControl } from './chip-group-control';
import { ChoiceGroupControl } from './choice-group-control';
import type { FormFieldProps } from './form-field.types';
import { SelectControl } from './select-control';
import { TextControl } from './text-control';

export function FormField<T extends string = string>({
	id: providedId,
	name,
	label,
	labelAction,
	description,
	warning,
	error,
	disabled,
	required,
	optional,
	className,
	...props
}: FormFieldProps<T>) {
	const generatedId = useId();
	const id = providedId ?? generatedId;
	const needsSelection =
		required &&
		!disabled &&
		props.type === 'checkbox-group' &&
		props.options.some((option) => !option.disabled);
	const describedBy =
		[
			needsSelection && id + '-requirement',
			description && id + '-description',
			warning && id + '-warning',
			error && id + '-error'
		]
			.filter(Boolean)
			.join(' ') || undefined;
	const aria = { 'aria-invalid': Boolean(error), 'aria-describedby': describedBy };
	const control = { id, name, disabled, required, ...aria };
	const title = (
		<>
			{label}
			{required ? <span aria-hidden="true"> *</span> : optional ? ' (optional)' : null}
		</>
	);
	const fieldLabel = <FieldLabel htmlFor={id}>{title}</FieldLabel>;
	const feedback = (
		<>
			{needsSelection && (
				<FieldDescription id={id + '-requirement'}>Select at least one option.</FieldDescription>
			)}
			{description && <FieldDescription id={id + '-description'}>{description}</FieldDescription>}
			{warning && (
				<FieldDescription id={id + '-warning'} className="flex items-center gap-1.5">
					<RiAlertLine className="size-4" aria-hidden />
					{warning}
				</FieldDescription>
			)}
			{error && <FieldError id={id + '-error'}>{error}</FieldError>}
		</>
	);
	const layout = { className, 'data-invalid': Boolean(error), 'data-disabled': Boolean(disabled) };
	if ('checked' in props) {
		const Toggle = props.type === 'switch' ? Switch : Checkbox;
		return (
			<FieldLayout {...layout}>
				<div className="flex items-center gap-2">
					<Toggle
						{...control}
						checked={props.checked}
						onCheckedChange={(checked) => props.onCheckedChange(checked)}
					/>
					<FieldLabel htmlFor={id}>{title}</FieldLabel>
				</div>
				{feedback}
			</FieldLayout>
		);
	}
	if (props.type === 'radio' || props.type === 'checkbox-group' || props.type === 'chip-group') {
		const legendId = id + '-legend';
		return (
			<FieldSet {...layout} {...aria} disabled={disabled}>
				<FieldLegend variant="label" id={legendId}>
					{title}
				</FieldLegend>
				{props.type === 'chip-group' ? (
					<ChipGroupControl control={control} group={props} />
				) : (
					<ChoiceGroupControl control={control} group={props} />
				)}
				{feedback}
			</FieldSet>
		);
	}
	return (
		<FieldLayout {...layout}>
			{labelAction ? (
				<div className="flex flex-wrap items-center justify-between gap-2">
					{fieldLabel}
					{labelAction}
				</div>
			) : (
				fieldLabel
			)}
			{props.type === 'select' ? (
				<SelectControl<T> control={control} select={props} />
			) : (
				<TextControl control={control} text={props} />
			)}
			{feedback}
		</FieldLayout>
	);
}
