import { RiErrorWarningLine } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { tagFormSchema } from './model';
import {
	TaxonomyApiError,
	createTagMutationOptions,
	updateTagMutationOptions,
	type Tag
} from './queries';

export interface TagFormDialogProps {
	mode: 'create' | 'edit';
	tag?: Tag;
	client?: typeof defaultApiClient;
	onOpenChange: (open: boolean) => void;
	onSaved: () => void;
	onSessionExpired?: () => void;
}

interface FieldErrors {
	name?: string;
	slug?: string;
}

export function TagFormDialog({
	mode,
	tag,
	client = defaultApiClient,
	onOpenChange,
	onSaved,
	onSessionExpired
}: TagFormDialogProps) {
	const isEdit = mode === 'edit' && Boolean(tag);

	const [name, setName] = useState(tag?.name ?? '');
	const [slug, setSlug] = useState(tag?.slug ?? '');
	const [description, setDescription] = useState(tag?.description ?? '');
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createTagMutationOptions(client));
	const updateMutation = useMutation(updateTagMutationOptions(client));
	const isPending = createMutation.isPending || updateMutation.isPending;

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setServerError(null);

		const parsed = tagFormSchema.safeParse({ name, slug, description });
		if (!parsed.success) {
			const nextErrors: FieldErrors = {};
			for (const issue of parsed.error.issues) {
				const key = issue.path[0];
				if (key === 'name' && !nextErrors.name) {
					nextErrors.name = issue.message;
				} else if (key === 'slug' && !nextErrors.slug) {
					nextErrors.slug = issue.message;
				}
			}
			setFieldErrors(nextErrors);
			return;
		}

		setFieldErrors({});

		try {
			if (isEdit && tag) {
				const patch: {
					name?: string;
					slug?: string;
					description?: string | null;
				} = {};
				if (parsed.data.name !== tag.name) {
					patch.name = parsed.data.name;
				}
				const trimmedSlug = parsed.data.slug ?? '';
				if (trimmedSlug && trimmedSlug !== tag.slug) {
					patch.slug = trimmedSlug;
				}
				const normalizedDescription = parsed.data.description || null;
				const currentDescription = tag.description ?? null;
				if (normalizedDescription !== currentDescription) {
					patch.description = normalizedDescription;
				}
				if (Object.keys(patch).length > 0) {
					await updateMutation.mutateAsync({ id: tag.id, body: patch });
					onSaved();
				}
			} else {
				const body: {
					name: string;
					slug?: string;
					description?: string;
				} = {
					name: parsed.data.name
				};
				if (parsed.data.slug) {
					body.slug = parsed.data.slug;
				}
				if (parsed.data.description) {
					body.description = parsed.data.description;
				}
				await createMutation.mutateAsync(body);
				onSaved();
			}
			onOpenChange(false);
		} catch (err) {
			if (err instanceof TaxonomyApiError && err.status === 401) {
				onSessionExpired?.();
				return;
			}
			setServerError(err instanceof Error ? err.message : 'Unable to save tag. Please try again.');
		}
	}

	return (
		<Dialog open onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit tag' : 'Add tag'}</DialogTitle>
					<DialogDescription>
						{isEdit
							? 'Renaming preserves the existing slug unless you edit it.'
							: 'Create a cross-cutting Tag shared across Articles and Events.'}
					</DialogDescription>
				</DialogHeader>

				<form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
					{serverError ? (
						<Alert variant="destructive">
							<RiErrorWarningLine />
							<AlertDescription>{serverError}</AlertDescription>
						</Alert>
					) : null}

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="tag-name">Name</Label>
						<Input
							id="tag-name"
							value={name}
							disabled={isPending}
							aria-invalid={Boolean(fieldErrors.name)}
							onChange={(event) => {
								setName(event.target.value);
								if (fieldErrors.name) {
									setFieldErrors((current) => ({ ...current, name: undefined }));
								}
							}}
						/>
						{fieldErrors.name ? (
							<p className="text-destructive text-xs">{fieldErrors.name}</p>
						) : null}
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="tag-slug">Slug{isEdit ? '' : ' (optional)'}</Label>
						<Input
							id="tag-slug"
							value={slug}
							disabled={isPending}
							placeholder={isEdit ? undefined : 'Generated from name if left blank'}
							aria-invalid={Boolean(fieldErrors.slug)}
							onChange={(event) => {
								setSlug(event.target.value);
								if (fieldErrors.slug) {
									setFieldErrors((current) => ({ ...current, slug: undefined }));
								}
							}}
						/>
						<p className="text-muted-foreground text-xs">
							{isEdit
								? 'Keep the current slug to preserve existing URLs.'
								: 'Leave blank to generate a normalized slug from the name.'}
						</p>
						{fieldErrors.slug ? (
							<p className="text-destructive text-xs">{fieldErrors.slug}</p>
						) : null}
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="tag-description">Description (optional)</Label>
						<textarea
							id="tag-description"
							rows={3}
							value={description}
							disabled={isPending}
							onChange={(event) => setDescription(event.target.value)}
							className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 disabled:bg-input/50 dark:bg-input/30 dark:disabled:bg-input/80 w-full rounded-lg border bg-transparent px-2.5 py-2 text-base transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
						/>
					</div>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isPending}>
							{isEdit
								? isPending
									? 'Saving...'
									: 'Save changes'
								: isPending
									? 'Creating...'
									: 'Create tag'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
