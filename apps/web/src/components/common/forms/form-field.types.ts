import type { ComponentProps, ReactNode } from 'react';

interface CommonProps {
	id?: string;
	name?: string;
	label: string;
	labelAction?: ReactNode;
	description?: ReactNode;
	warning?: ReactNode;
	error?: string;
	disabled?: boolean;
	required?: boolean;
	optional?: boolean;
	className?: string;
}

interface ValueProps<T> {
	value: T;
	onValueChange: (value: T) => void;
}

export interface FormFieldOption<T extends string = string> {
	value: T;
	label: string;
	disabled?: boolean;
	badge?: string;
}

export interface PasswordOptions {
	visible?: boolean;
	onVisibleChange?: (visible: boolean) => void;
	toggleLabel?: string;
}

export type TextProps = ValueProps<string> &
	Pick<
		ComponentProps<'input'>,
		| 'placeholder'
		| 'autoComplete'
		| 'maxLength'
		| 'minLength'
		| 'readOnly'
		| 'autoFocus'
		| 'inputMode'
	> &
	(
		| { type: 'textarea'; rows?: number; onBlur?: ComponentProps<'textarea'>['onBlur'] }
		| ((
				| ({ type: 'password' } & PasswordOptions)
				| {
						type?:
							| 'text'
							| 'email'
							| 'tel'
							| 'url'
							| 'search'
							| 'number'
							| 'date'
							| 'time'
							| 'datetime-local';
				  }
		  ) &
				Pick<ComponentProps<'input'>, 'min' | 'max' | 'step' | 'pattern' | 'onBlur'>)
	);

export type ChoiceProps<T extends string> = { options: readonly FormFieldOption<T>[] } & (
	| ({ type: 'select'; placeholder?: string; clearable?: false } & ValueProps<T>)
	| ({ type: 'select'; placeholder?: string; clearable: true } & ValueProps<T | ''>)
	| ({ type: 'radio'; orientation?: 'horizontal' | 'vertical' } & ValueProps<T>)
	| {
			type: 'checkbox-group';
			columns?: 1 | 2 | 3;
			emptyMessage?: string;
			value: readonly T[];
			onValueChange: (value: T[]) => void;
	  }
	| {
			type: 'chip-group';
			emptyMessage?: string;
			value: readonly T[];
			onValueChange: (value: T[]) => void;
	  }
);

export type FormFieldProps<T extends string = string> = CommonProps &
	(
		| TextProps
		| ChoiceProps<T>
		| {
				type: 'checkbox' | 'switch';
				checked: boolean;
				onCheckedChange: (checked: boolean) => void;
		  }
	);

export type ControlProps = Pick<CommonProps, 'name' | 'disabled' | 'required'> & {
	id: string;
	'aria-invalid': boolean;
	'aria-describedby'?: string;
};

export type GroupProps<T extends string> = Extract<
	ChoiceProps<T>,
	{ type: 'radio' | 'checkbox-group' }
>;
