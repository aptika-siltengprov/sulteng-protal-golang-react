import { useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { FormField } from './index';

afterEach(cleanup);
const options = [
	{ value: 'a', label: 'Alpha' },
	{ value: 'b', label: 'Beta' }
] as const;

it('links labels and feedback to the correct field', async () => {
	const change = vi.fn();
	render(
		<>
			<FormField
				label="Title"
				required
				value=""
				onValueChange={change}
				description="Details"
				warning="Warning"
				error="Missing"
			/>
			<FormField label="Body" type="textarea" value="" rows={6} onValueChange={change} />
		</>
	);
	const title = screen.getByRole('textbox', { name: 'Title' });
	expect(title).toBeRequired();
	expect(title).toHaveAccessibleDescription('Details Warning Missing');
	expect(title).toBeInvalid();
	const body = screen.getByRole('textbox', { name: 'Body' });
	expect(body).toHaveAttribute('rows', '6');
	expect(body).not.toHaveAttribute('aria-describedby');
	await userEvent.type(body, 'x');
	expect(change).toHaveBeenCalledWith('x');
});

it('reveals a password without submitting the form', async () => {
	const submit = vi.fn();
	render(
		<form onSubmit={submit}>
			<FormField type="password" label="Password" value="secret" onValueChange={vi.fn()} />
		</form>
	);
	const input = screen.getByLabelText('Password');
	expect(input).toHaveAttribute('type', 'password');
	await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
	expect(input).toHaveAttribute('type', 'text');
	expect(submit).not.toHaveBeenCalled();
});

it.each(['switch', 'checkbox'] as const)('toggles a %s through its label', async (type) => {
	const change = vi.fn();
	render(<FormField label="Active" type={type} checked={false} onCheckedChange={change} />);
	expect(screen.getByRole(type, { name: 'Active' })).not.toBeChecked();
	await userEvent.click(screen.getByText('Active'));
	expect(change).toHaveBeenCalledWith(true);
});

it('selects one radio option', async () => {
	const change = vi.fn();
	render(
		<FormField type="radio" label="Mode" value="a" options={options} onValueChange={change} />
	);
	expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument();
	await userEvent.click(screen.getByRole('radio', { name: 'Beta' }));
	expect(change).toHaveBeenCalledWith('b');
});

it('updates checkbox membership and preserves disabled selections', async () => {
	function Group() {
		const [values, setValues] = useState(['a']);
		return (
			<FormField
				type="checkbox-group"
				label="Tags"
				options={[{ ...options[0], disabled: true }, options[1]]}
				value={values}
				onValueChange={setValues}
			/>
		);
	}
	render(<Group />);
	const alpha = screen.getByRole('checkbox', { name: 'Alpha' });
	const beta = screen.getByRole('checkbox', { name: 'Beta' });
	await userEvent.click(alpha);
	await userEvent.click(beta);
	expect(alpha).toBeChecked();
	expect(beta).toBeChecked();
	await userEvent.click(beta);
	expect(beta).not.toBeChecked();
});

it('shows select labels and clears to the empty string', async () => {
	const user = userEvent.setup();
	const change = vi.fn();
	function Category() {
		const [value, setValue] = useState('');
		return (
			<FormField
				type="select"
				label="Category"
				placeholder="No category"
				clearable
				options={options}
				value={value}
				onValueChange={(next) => {
					setValue(next);
					change(next);
				}}
			/>
		);
	}
	render(<Category />);
	const trigger = screen.getByRole('combobox', { name: /Category/ });
	await user.click(trigger);
	await user.click(await screen.findByRole('option', { name: 'Beta' }));
	expect(trigger).toHaveTextContent('Beta');
	expect(change).toHaveBeenLastCalledWith('b');
	await user.click(trigger);
	await user.click(await screen.findByRole('option', { name: 'No category' }));
	expect(change).toHaveBeenLastCalledWith('');
	expect(trigger).toHaveTextContent('No category');
});

it('requires any one enabled checkbox and revalidates after deselection', async () => {
	function RequiredGroup() {
		const [values, setValues] = useState<string[]>([]);
		return (
			<form aria-label="Editor">
				<FormField
					type="checkbox-group"
					name="tags"
					required
					label="Tags"
					options={options}
					value={values}
					onValueChange={setValues}
				/>
			</form>
		);
	}
	render(<RequiredGroup />);
	const form = screen.getByRole('form');
	expect(form).toBeInvalid();
	expect(screen.getByRole('group', { name: 'Tags' })).toHaveAccessibleDescription(
		'Select at least one option.'
	);
	const beta = screen.getByRole('checkbox', { name: 'Beta' });
	await userEvent.click(beta);
	expect(form).toBeValid();
	await userEvent.click(beta);
	expect(form).toBeInvalid();
	await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
	expect(form).toBeValid();
});

it('ignores disabled choices for validation and skips a disabled group', () => {
	const field = (
		<FormField
			type="checkbox-group"
			required
			label="Tags"
			options={[{ ...options[0], disabled: true }, options[1]]}
			value={['a']}
			onValueChange={vi.fn()}
		/>
	);
	const { rerender } = render(<form aria-label="Editor">{field}</form>);
	const form = screen.getByRole('form');
	expect(form).toBeInvalid();
	rerender(
		<form aria-label="Editor">
			<FormField
				type="checkbox-group"
				required
				disabled
				label="Tags"
				options={options}
				value={[]}
				onValueChange={vi.fn()}
			/>
		</form>
	);
	expect(form).toBeValid();
});

it('toggles chip-group selections and renders badges', async () => {
	function Chips() {
		const [values, setValues] = useState<string[]>(['a']);
		return (
			<FormField
				type="chip-group"
				label="Tags"
				options={[{ ...options[0], badge: 'Archived' }, options[1]]}
				value={values}
				onValueChange={setValues}
			/>
		);
	}
	render(<Chips />);
	const alpha = screen.getByRole('button', { name: /Alpha/ });
	const beta = screen.getByRole('button', { name: 'Beta' });
	expect(alpha).toHaveAttribute('aria-pressed', 'true');
	expect(alpha).toHaveTextContent('Archived');
	expect(beta).toHaveAttribute('aria-pressed', 'false');
	await userEvent.click(beta);
	expect(beta).toHaveAttribute('aria-pressed', 'true');
	await userEvent.click(alpha);
	expect(alpha).toHaveAttribute('aria-pressed', 'false');
});
