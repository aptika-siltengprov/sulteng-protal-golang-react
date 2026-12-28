import { useState, type ComponentProps } from 'react';
import { RiEyeLine, RiEyeOffLine } from '@remixicon/react';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/components/ui/input-group';

import type { PasswordOptions } from './form-field.types';

export function PasswordControl({
	visible: controlledVisible,
	onVisibleChange,
	toggleLabel = 'password',
	...props
}: ComponentProps<'input'> & PasswordOptions) {
	const [localVisible, setLocalVisible] = useState(false);
	const visible = controlledVisible ?? localVisible;
	function toggleVisibility() {
		if (controlledVisible === undefined) setLocalVisible(!visible);
		onVisibleChange?.(!visible);
	}
	return (
		<InputGroup>
			<InputGroupInput {...props} type={visible ? 'text' : 'password'} />
			<InputGroupAddon align="inline-end">
				<InputGroupButton
					size="icon-xs"
					type="button"
					disabled={props.disabled}
					aria-label={`${visible ? 'Hide' : 'Show'} ${toggleLabel}`}
					aria-pressed={visible}
					aria-controls={props.id}
					onClick={toggleVisibility}
				>
					{visible ? <RiEyeOffLine /> : <RiEyeLine />}
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	);
}
