import { RiEyeLine, RiEyeOffLine } from '@remixicon/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface PasswordInputProps {
	id: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	autoComplete?: string;
	visible: boolean;
	onToggleVisible: () => void;
	showLabel: string;
	hideLabel: string;
	invalid?: boolean;
	describedBy?: string;
	disabled?: boolean;
}

export function PasswordInput({
	id,
	name,
	value,
	onChange,
	autoComplete,
	visible,
	onToggleVisible,
	showLabel,
	hideLabel,
	invalid = false,
	describedBy,
	disabled = false
}: PasswordInputProps) {
	return (
		<div className="relative">
			<Input
				id={id}
				name={name}
				type={visible ? 'text' : 'password'}
				autoComplete={autoComplete}
				className="pr-9"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				aria-invalid={invalid}
				aria-describedby={describedBy}
				disabled={disabled}
			/>
			<Button
				type="button"
				variant="ghost"
				size="icon-xs"
				className="absolute top-1/2 right-1 -translate-y-1/2"
				onClick={onToggleVisible}
				aria-label={visible ? hideLabel : showLabel}
				aria-pressed={visible}
				disabled={disabled}
			>
				{visible ? <RiEyeOffLine /> : <RiEyeLine />}
			</Button>
		</div>
	);
}
