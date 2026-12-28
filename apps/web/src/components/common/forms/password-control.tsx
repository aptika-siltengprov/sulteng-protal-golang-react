import { useState, type ComponentProps } from 'react';
import { RiEyeLine, RiEyeOffLine } from '@remixicon/react';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/components/ui/input-group';

export function PasswordControl(props: ComponentProps<'input'>) {
	const [visible, setVisible] = useState(false);
	return (
		<InputGroup>
			<InputGroupInput {...props} type={visible ? 'text' : 'password'} />
			<InputGroupAddon align="inline-end">
				<InputGroupButton
					size="icon-xs"
					type="button"
					disabled={props.disabled}
					aria-label={visible ? 'Hide password' : 'Show password'}
					aria-controls={props.id}
					onClick={() => setVisible(!visible)}
				>
					{visible ? <RiEyeOffLine /> : <RiEyeLine />}
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	);
}
