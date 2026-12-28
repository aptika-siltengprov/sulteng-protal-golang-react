import { useEffect, useId, useRef, useState } from 'react';
import {
	RiArrowGoBackLine,
	RiArrowGoForwardLine,
	RiBold,
	RiDoubleQuotesL,
	RiH2,
	RiH3,
	RiH4,
	RiItalic,
	RiLink,
	RiListOrdered,
	RiListUnordered,
	RiSeparator,
	RiStrikethrough,
	RiUnderline
} from '@remixicon/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import {
	Field as FieldLayout,
	FieldDescription,
	FieldError,
	FieldLabel
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

export interface RichTextEditorProps {
	id?: string;
	label: string;
	value: string;
	onValueChange: (html: string) => void;
	placeholder?: string;
	description?: string;
	error?: string;
	disabled?: boolean;
	required?: boolean;
	optional?: boolean;
	className?: string;
}

function isAllowedLinkUrl(raw: string): boolean {
	try {
		const parsed = new URL(raw);
		return (
			parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
		);
	} catch {
		return false;
	}
}

interface ToolbarButtonProps {
	label: string;
	active?: boolean;
	disabled?: boolean;
	onClick: () => void;
	children: React.ReactNode;
}

function ToolbarButton({ label, active, disabled, onClick, children }: ToolbarButtonProps) {
	return (
		<Button
			type="button"
			variant={active ? 'secondary' : 'ghost'}
			size="icon-sm"
			aria-label={label}
			aria-pressed={active}
			disabled={disabled}
			title={label}
			onClick={onClick}
		>
			{children}
		</Button>
	);
}

function LinkToolbarControl({
	editor,
	active,
	disabled
}: {
	editor: Editor | null;
	active: boolean;
	disabled?: boolean;
}) {
	const [open, setOpen] = useState(false);
	const [url, setUrl] = useState('');
	const [linkError, setLinkError] = useState<string | null>(null);
	const urlInputId = useId();

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen && editor) {
			const existing = editor.getAttributes('link').href;
			setUrl(typeof existing === 'string' ? existing : '');
			setLinkError(null);
		}
		setOpen(nextOpen);
	};

	const handleApply = () => {
		if (!editor) return;
		const trimmed = url.trim();
		if (!trimmed) {
			editor.chain().focus().extendMarkRange('link').unsetLink().run();
			setOpen(false);
			return;
		}
		if (!isAllowedLinkUrl(trimmed)) {
			setLinkError('Use a valid http://, https://, or mailto: URL.');
			return;
		}
		editor.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
		setOpen(false);
	};

	const handleRemove = () => {
		if (!editor) return;
		editor.chain().focus().extendMarkRange('link').unsetLink().run();
		setUrl('');
		setLinkError(null);
		setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant={active ? 'secondary' : 'ghost'}
						size="icon-sm"
						aria-label="Link"
						aria-pressed={active}
						disabled={disabled}
						title="Link"
					>
						<RiLink className="size-4" />
					</Button>
				}
			/>
			<PopoverContent align="start" className="w-80">
				<div className="space-y-2">
					<Label htmlFor={urlInputId}>Link URL</Label>
					<Input
						id={urlInputId}
						type="url"
						value={url}
						onChange={(e) => {
							setUrl(e.target.value);
							if (linkError) setLinkError(null);
						}}
						placeholder="https://example.go.id or mailto:..."
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								handleApply();
							}
						}}
					/>
					{linkError ? <p className="text-destructive text-xs">{linkError}</p> : null}
					<div className="flex items-center justify-between gap-2 pt-1">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleRemove}
							disabled={!active}
						>
							Remove
						</Button>
						<Button type="button" size="sm" onClick={handleApply}>
							Apply
						</Button>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

export function RichTextEditor({
	id: providedId,
	label,
	value,
	onValueChange,
	placeholder,
	description,
	error,
	disabled = false,
	required,
	optional,
	className
}: RichTextEditorProps) {
	const generatedId = useId();
	const id = providedId ?? generatedId;
	const labelId = `${id}-label`;
	const describedBy =
		[description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') ||
		undefined;

	const lastEmittedRef = useRef(value);
	const onValueChangeRef = useRef(onValueChange);

	useEffect(() => {
		onValueChangeRef.current = onValueChange;
	}, [onValueChange]);

	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				heading: { levels: [2, 3, 4] },
				link: false,
				underline: false
			}),
			Underline,
			Link.configure({
				openOnClick: false,
				autolink: false,
				isAllowedUri: (url) => isAllowedLinkUrl(url)
			})
		],
		content: value || '',
		editable: !disabled,
		immediatelyRender: false,
		editorProps: {
			attributes: {
				id,
				role: 'textbox',
				'aria-multiline': 'true',
				'aria-labelledby': labelId,
				'aria-invalid': String(Boolean(error)),
				...(describedBy ? { 'aria-describedby': describedBy } : {}),
				...(placeholder ? { 'data-placeholder': placeholder } : {}),
				class: 'prose-content min-h-48 px-3 py-2.5 text-sm outline-none focus-visible:outline-none'
			}
		},
		onUpdate: ({ editor: current }) => {
			const html = current.getHTML();
			lastEmittedRef.current = html;
			onValueChangeRef.current(html);
		}
	});

	// Keep TipTap editable state in sync with form disabled/submitting state.
	useEffect(() => {
		if (!editor) return;
		editor.setEditable(!disabled);
	}, [editor, disabled]);

	// Keep accessibility attributes synchronized when error/description changes after mount.
	useEffect(() => {
		if (!editor) return;
		editor.setOptions({
			editorProps: {
				...editor.options.editorProps,
				attributes: {
					id,
					role: 'textbox',
					'aria-multiline': 'true',
					'aria-labelledby': labelId,
					'aria-invalid': String(Boolean(error)),
					...(describedBy ? { 'aria-describedby': describedBy } : {}),
					...(placeholder ? { 'data-placeholder': placeholder } : {}),
					class:
						'prose-content min-h-48 px-3 py-2.5 text-sm outline-none focus-visible:outline-none'
				}
			}
		});
	}, [editor, id, labelId, error, describedBy, placeholder]);

	// Sync external value resets (for example, loading a different record).
	useEffect(() => {
		if (!editor) return;
		if (value !== lastEmittedRef.current && value !== editor.getHTML()) {
			lastEmittedRef.current = value;
			editor.commands.setContent(value || '', { emitUpdate: false });
		}
	}, [editor, value]);

	const active = useEditorState({
		editor,
		selector: ({ editor: e }) => ({
			h2: e?.isActive('heading', { level: 2 }) ?? false,
			h3: e?.isActive('heading', { level: 3 }) ?? false,
			h4: e?.isActive('heading', { level: 4 }) ?? false,
			bold: e?.isActive('bold') ?? false,
			italic: e?.isActive('italic') ?? false,
			underline: e?.isActive('underline') ?? false,
			strike: e?.isActive('strike') ?? false,
			bulletList: e?.isActive('bulletList') ?? false,
			orderedList: e?.isActive('orderedList') ?? false,
			blockquote: e?.isActive('blockquote') ?? false,
			link: e?.isActive('link') ?? false,
			canUndo: e?.can().undo() ?? false,
			canRedo: e?.can().redo() ?? false
		})
	});

	const title = (
		<>
			{label}
			{required ? <span aria-hidden="true"> *</span> : optional ? ' (optional)' : null}
		</>
	);

	return (
		<FieldLayout
			className={className}
			data-invalid={Boolean(error)}
			data-disabled={Boolean(disabled)}
		>
			<FieldLabel id={labelId} htmlFor={id}>
				{title}
			</FieldLabel>
			<div
				className={cn(
					'border-input bg-background focus-within:border-ring focus-within:ring-ring/50 rounded-md border focus-within:ring-3',
					error &&
						'border-destructive focus-within:border-destructive focus-within:ring-destructive/20',
					disabled && 'opacity-60'
				)}
			>
				<div
					role="toolbar"
					aria-label="Formatting"
					className="border-border flex flex-wrap items-center gap-0.5 border-b p-1"
				>
					<ToolbarButton
						label="Heading 2"
						active={active?.h2}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
					>
						<RiH2 className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Heading 3"
						active={active?.h3}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
					>
						<RiH3 className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Heading 4"
						active={active?.h4}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()}
					>
						<RiH4 className="size-4" />
					</ToolbarButton>

					<Separator orientation="vertical" className="mx-1 h-5" />

					<ToolbarButton
						label="Bold"
						active={active?.bold}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleBold().run()}
					>
						<RiBold className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Italic"
						active={active?.italic}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleItalic().run()}
					>
						<RiItalic className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Underline"
						active={active?.underline}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleUnderline().run()}
					>
						<RiUnderline className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Strikethrough"
						active={active?.strike}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleStrike().run()}
					>
						<RiStrikethrough className="size-4" />
					</ToolbarButton>

					<Separator orientation="vertical" className="mx-1 h-5" />

					<ToolbarButton
						label="Bullet list"
						active={active?.bulletList}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleBulletList().run()}
					>
						<RiListUnordered className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Ordered list"
						active={active?.orderedList}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleOrderedList().run()}
					>
						<RiListOrdered className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Blockquote"
						active={active?.blockquote}
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().toggleBlockquote().run()}
					>
						<RiDoubleQuotesL className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Horizontal rule"
						disabled={disabled || !editor}
						onClick={() => editor?.chain().focus().setHorizontalRule().run()}
					>
						<RiSeparator className="size-4" />
					</ToolbarButton>

					<Separator orientation="vertical" className="mx-1 h-5" />

					<LinkToolbarControl
						editor={editor}
						active={Boolean(active?.link)}
						disabled={disabled || !editor}
					/>

					<Separator orientation="vertical" className="mx-1 h-5" />

					<ToolbarButton
						label="Undo"
						disabled={disabled || !editor || !active?.canUndo}
						onClick={() => editor?.chain().focus().undo().run()}
					>
						<RiArrowGoBackLine className="size-4" />
					</ToolbarButton>
					<ToolbarButton
						label="Redo"
						disabled={disabled || !editor || !active?.canRedo}
						onClick={() => editor?.chain().focus().redo().run()}
					>
						<RiArrowGoForwardLine className="size-4" />
					</ToolbarButton>
				</div>
				<EditorContent editor={editor} />
			</div>
			{description ? (
				<FieldDescription id={`${id}-description`}>{description}</FieldDescription>
			) : null}
			{error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
		</FieldLayout>
	);
}
