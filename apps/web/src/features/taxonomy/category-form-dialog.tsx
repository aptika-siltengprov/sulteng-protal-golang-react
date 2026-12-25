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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	CONTENT_TYPES,
	CONTENT_TYPE_LABELS,
	categoryFormSchema,
	type ContentTypeValue
} from './model';
import {
	TaxonomyApiError,
	createCategoryMutationOptions,
	updateCategoryMutationOptions,
	type Category
} from './queries';

export interface CategoryFormDialogProps {
	mode: 'create' | 'edit';
	category?: Category;
	client?: typeof defaultApiClient;
	onOpenChange: (open: boolean) => void;
	onSaved: () => void;
	onSessionExpired?: () => void;
}

interface FieldErrors {
	name?: string;
	slug?: string;
}

export function CategoryFormDialog({
	mode,
	category,
	client = defaultApiClient,
	onOpenChange,
	onSaved,
	onSessionExpired
}: CategoryFormDialogProps) {
	const isEdit = mode === 'edit' && Boolean(category);

	const [contentType, setContentType] = useState<ContentTypeValue>(
		category?.contentType ?? 'article'
	);
	const [name, setName] = useState(category?.name ?? '');
	const [slug, setSlug] = useState(category?.slug ?? '');
	const [description, setDescription] = useState(category?.description ?? '');
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createCategoryMutationOptions(client));
	const updateMutation = useMutation(updateCategoryMutationOptions(client));
	const isPending = createMutation.isPending || updateMutation.isPending;

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setServerError(null);

		const parsed = categoryFormSchema.safeParse({ contentType, name, slug, description });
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
			if (isEdit && category) {
				const patch: {
					name?: string;
					slug?: string;
					description?: string | null;
				} = {};
				if (parsed.data.name !== category.name) {
					patch.name = parsed.data.name;
				}
				const trimmedSlug = parsed.data.slug ?? '';
				if (trimmedSlug && trimmedSlug !== category.slug) {
					patch.slug = trimmedSlug;
				}
				const normalizedDescription = parsed.data.description || null;
				const currentDescription = category.description ?? null;
				if (normalizedDescription !== currentDescription) {
					patch.description = normalizedDescription;
				}
				if (Object.keys(patch).length > 0) {
					await updateMutation.mutateAsync({ id: category.id, body: patch });
					onSaved();
				}
			} else {
				const body: {
					contentType: ContentTypeValue;
					name: string;
					slug?: string;
					description?: string;
				} = {
					contentType: parsed.data.contentType,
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
			setServerError(
				err instanceof Error ? err.message : 'Unable to save category. Please try again.'
			);
		}
	}

	return (
		<Dialog open onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit category' : 'Add category'}</DialogTitle>
					<DialogDescription>
						{isEdit
							? 'Content type cannot be changed. Renaming preserves the existing slug unless you edit it.'
							: 'Create a Category scoped to Articles or Events.'}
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
						<Label htmlFor="category-content-type">Content type</Label>
						<Select
							value={contentType}
							disabled={isPending || isEdit}
							onValueChange={(value) => {
								if (value === 'article' || value === 'event') {
									setContentType(value);
								}
							}}
						>
							<SelectTrigger id="category-content-type" className="w-full">
								<SelectValue>{CONTENT_TYPE_LABELS[contentType]}</SelectValue>
							</SelectTrigger>
							<SelectContent>
								{CONTENT_TYPES.map((item) => (
									<SelectItem key={item} value={item}>
										{CONTENT_TYPE_LABELS[item]}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{isEdit ? (
							<p className="text-muted-foreground text-xs">
								Content type is immutable after creation.
							</p>
						) : null}
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="category-name">Name</Label>
						<Input
							id="category-name"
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
						<Label htmlFor="category-slug">Slug{isEdit ? '' : ' (optional)'}</Label>
						<Input
							id="category-slug"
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
						<Label htmlFor="category-description">Description (optional)</Label>
						<textarea
							id="category-description"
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
									: 'Create category'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
