import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasVisibleText } from '@/lib/rich-text';
import { RichTextEditor, RichTextViewer } from './index';

afterEach(cleanup);

function ControlledEditor({
	initialValue = '',
	onChange,
	...props
}: {
	initialValue?: string;
	onChange?: (html: string) => void;
} & Partial<React.ComponentProps<typeof RichTextEditor>>) {
	const [value, setValue] = useState(initialValue);
	return (
		<RichTextEditor
			id="test-body"
			label="Body"
			value={value}
			onValueChange={(next) => {
				setValue(next);
				onChange?.(next);
			}}
			{...props}
		/>
	);
}

describe('RichTextViewer', () => {
	it('renders server-sanitized HTML inside a shared prose container', () => {
		const { container } = render(
			<RichTextViewer
				html='<h2>Heading</h2><p>Paragraph with <strong>bold</strong> and <a href="https://example.go.id" rel="noopener noreferrer" target="_blank">link</a>.</p>'
				className="extra"
			/>
		);
		const root = container.firstElementChild;
		expect(root).toHaveClass('prose-content', 'extra');
		expect(screen.getByRole('heading', { level: 2, name: 'Heading' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute(
			'href',
			'https://example.go.id'
		);
	});

	it('renders nothing when html is empty or null', () => {
		const { container, rerender } = render(<RichTextViewer html={null} />);
		expect(container).toBeEmptyDOMElement();
		rerender(<RichTextViewer html="" />);
		expect(container).toBeEmptyDOMElement();
	});
});

describe('RichTextEditor', () => {
	it('wires label, aria-invalid, aria-describedby, and prose-content class', () => {
		render(
			<ControlledEditor
				description="Use formatting carefully."
				error="Body is required when publishing an article."
			/>
		);

		const textbox = screen.getByRole('textbox', { name: 'Body' });
		expect(textbox).toHaveClass('prose-content');
		expect(textbox).toHaveAttribute('aria-invalid', 'true');
		const describedBy = textbox.getAttribute('aria-describedby') ?? '';
		expect(describedBy).toContain('test-body-description');
		expect(describedBy).toContain('test-body-error');
		expect(screen.getByText('Use formatting carefully.')).toHaveAttribute(
			'id',
			'test-body-description'
		);
		expect(screen.getByText('Body is required when publishing an article.')).toHaveAttribute(
			'id',
			'test-body-error'
		);
	});

	it('disables editing and toolbar controls when disabled', () => {
		render(<ControlledEditor initialValue="<p>Locked</p>" disabled />);

		const textbox = screen.getByRole('textbox', { name: 'Body' });
		expect(textbox).toHaveAttribute('contenteditable', 'false');
		expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Heading 2' })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Link' })).toBeDisabled();
	});

	it('exposes H2-H4 toolbar controls without H1', () => {
		render(<ControlledEditor />);
		expect(screen.queryByRole('button', { name: 'Heading 1' })).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Heading 2' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Heading 3' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Heading 4' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Redo' })).toBeInTheDocument();
	});

	it('applies toolbar formatting actions and emits HTML', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<ControlledEditor initialValue="<p>Hello</p>" onChange={onChange} />);

		const h2Button = screen.getByRole('button', { name: 'Heading 2' });
		await user.click(h2Button);

		await waitFor(() => {
			expect(onChange).toHaveBeenCalledWith(expect.stringContaining('<h2>Hello</h2>'));
		});
		expect(h2Button).toHaveAttribute('aria-pressed', 'true');

		const textbox = screen.getByRole('textbox', { name: 'Body' });
		textbox.focus();
		const selectText = () => {
			const block = textbox.querySelector('h2, p, li, blockquote p');
			expect(block).not.toBeNull();
			const range = document.createRange();
			range.selectNodeContents(block!);
			const selection = window.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(range);
		};

		selectText();
		await user.click(screen.getByRole('button', { name: 'Bold' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<strong>');
		});

		selectText();
		await user.click(screen.getByRole('button', { name: 'Italic' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<em>');
		});

		selectText();
		await user.click(screen.getByRole('button', { name: 'Underline' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<u>');
		});

		selectText();
		await user.click(screen.getByRole('button', { name: 'Strikethrough' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<s>');
		});

		await user.click(screen.getByRole('button', { name: 'Bullet list' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<ul>');
		});

		await user.click(screen.getByRole('button', { name: 'Ordered list' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<ol>');
		});

		await user.click(screen.getByRole('button', { name: 'Ordered list' }));
		await user.click(screen.getByRole('button', { name: 'Blockquote' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<blockquote>');
		});

		await user.click(screen.getByRole('button', { name: 'Horizontal rule' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toContain('<hr>');
		});

		const beforeUndo = onChange.mock.calls.at(-1)?.[0] ?? '';
		await user.click(screen.getByRole('button', { name: 'Undo' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).not.toBe(beforeUndo);
		});

		await user.click(screen.getByRole('button', { name: 'Redo' }));
		await waitFor(() => {
			expect(onChange.mock.calls.at(-1)?.[0]).toBe(beforeUndo);
		});
	});

	it('adds, edits, and removes inline links via the link popover', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<ControlledEditor initialValue="<p>Official docs</p>" onChange={onChange} />);

		const textbox = screen.getByRole('textbox', { name: 'Body' });
		textbox.focus();
		const textNode = textbox.querySelector('p')?.firstChild;
		expect(textNode).not.toBeNull();
		const range = document.createRange();
		range.setStart(textNode!, 0);
		range.setEnd(textNode!, 'Official docs'.length);
		const selection = window.getSelection();
		selection?.removeAllRanges();
		selection?.addRange(range);

		await user.click(screen.getByRole('button', { name: 'Link' }));
		const urlInput = await screen.findByLabelText('Link URL');
		await user.type(urlInput, 'https://example.go.id');
		await user.click(screen.getByRole('button', { name: 'Apply' }));

		await waitFor(() => {
			expect(onChange).toHaveBeenCalledWith(
				expect.stringContaining('href="https://example.go.id"')
			);
			expect(screen.queryByLabelText('Link URL')).not.toBeInTheDocument();
		});

		await user.click(screen.getByRole('button', { name: 'Link' }));
		const editInput = await screen.findByLabelText('Link URL');
		expect(editInput).toHaveValue('https://example.go.id');
		await user.clear(editInput);
		await user.type(editInput, 'mailto:info@example.go.id');
		await user.click(screen.getByRole('button', { name: 'Apply' }));

		await waitFor(() => {
			expect(onChange).toHaveBeenCalledWith(
				expect.stringContaining('href="mailto:info@example.go.id"')
			);
			expect(screen.queryByLabelText('Link URL')).not.toBeInTheDocument();
		});

		await user.click(screen.getByRole('button', { name: 'Link' }));
		await user.click(await screen.findByRole('button', { name: 'Remove' }));

		await waitFor(() => {
			const lastHtml = onChange.mock.calls.at(-1)?.[0] ?? '';
			expect(lastHtml).not.toContain('<a ');
		});
	});

	it('rejects bare mailto: URLs in the link popover', async () => {
		const user = userEvent.setup();
		render(<ControlledEditor initialValue="<p>Contact us</p>" />);

		await user.click(screen.getByRole('button', { name: 'Link' }));
		const urlInput = await screen.findByLabelText('Link URL');
		await user.type(urlInput, 'mailto:');
		await user.click(screen.getByRole('button', { name: 'Apply' }));

		expect(
			await screen.findByText('Use a valid http://, https://, or mailto: URL.')
		).toBeInTheDocument();
	});

	it('treats skipped element fallback text as empty in hasVisibleText', () => {
		expect(hasVisibleText('<svg><text>Hidden</text></svg>')).toBe(false);
		expect(hasVisibleText('<iframe>Fallback</iframe>')).toBe(false);
		expect(hasVisibleText('<noscript>Enable JS</noscript>')).toBe(false);
		expect(hasVisibleText('<object>Obj</object>')).toBe(false);
		expect(hasVisibleText('<template>Tpl</template>')).toBe(false);
		expect(hasVisibleText('<p>Visible</p>')).toBe(true);
	});
});
