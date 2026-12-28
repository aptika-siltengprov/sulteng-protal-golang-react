import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { ControlProps, TextProps } from './form-field.types';
import { PasswordControl } from './password-control';

export function TextControl({ control, text }: { control: ControlProps; text: TextProps }) {
	const { type, onValueChange, onBlur, ...rest } = text;
	if (type === 'textarea') {
		return (
			<Textarea
				{...control}
				rows={3}
				{...rest}
				onBlur={onBlur}
				className="field-sizing-fixed"
				onChange={(event) => onValueChange(event.target.value)}
			/>
		);
	}
	const Control = type === 'password' ? PasswordControl : Input;
	return (
		<Control
			{...control}
			{...rest}
			type={type}
			onBlur={onBlur}
			onChange={(event) => onValueChange(event.target.value)}
		/>
	);
}
