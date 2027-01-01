import { RiArchiveLine, RiDraftLine, RiGlobalLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TaxonomyOption } from '@/features/taxonomy';
import { formatTimestamp } from '../format';
import {
	ARTICLE_STATUSES,
	ARTICLE_STATUS_LABELS,
	type ArticleFormInput,
	type ArticleStatusValue
} from '../model';
import type { PortalArticle } from '../queries';

export interface ArticleFormSidebarProps {
	article?: PortalArticle;
	values: ArticleFormInput;
	fieldErrors: Record<string, string>;
	categoryOptions: TaxonomyOption[];
	tagOptions: TaxonomyOption[];
	busy: boolean;
	isArchived: boolean;
	onFieldChange: <K extends keyof ArticleFormInput>(key: K, next: ArticleFormInput[K]) => void;
	onQuickStatus: (status: ArticleStatusValue) => void;
	onArchive: () => void;
}

export function ArticleFormSidebar({
	article,
	values,
	fieldErrors,
	categoryOptions,
	tagOptions,
	busy,
	isArchived,
	onFieldChange,
	onQuickStatus,
	onArchive
}: ArticleFormSidebarProps) {
	return (
		<div className="space-y-6">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Publication</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<FormField<ArticleStatusValue>
						id="article-status"
						label="Status"
						type="select"
						options={ARTICLE_STATUSES.map((value) => ({
							value,
							label: ARTICLE_STATUS_LABELS[value]
						}))}
						value={values.status}
						onValueChange={(value: ArticleStatusValue) => onFieldChange('status', value)}
						disabled={busy || isArchived}
						error={fieldErrors.status}
					/>

					<FormField
						id="article-publishing-unit"
						label="Publishing unit"
						value={values.publishingUnit}
						onValueChange={(value) => onFieldChange('publishingUnit', value)}
						placeholder="e.g. Diskominfo Sulawesi Tengah"
						disabled={busy}
						error={fieldErrors.publishingUnit}
					/>

					<FormField
						id="article-featured"
						label="Featured"
						type="switch"
						description="Highlight this article in featured news slots."
						checked={values.featured}
						onCheckedChange={(checked) => onFieldChange('featured', checked)}
						disabled={busy}
					/>

					{article ? (
						<div className="text-muted-foreground space-y-1 text-xs">
							<div>Created: {formatTimestamp(article.createdAt)}</div>
							<div>Updated: {formatTimestamp(article.updatedAt)}</div>
							<div>Published: {formatTimestamp(article.publishedAt)}</div>
							{article.archivedAt ? (
								<div>Archived: {formatTimestamp(article.archivedAt)}</div>
							) : null}
						</div>
					) : null}

					{article && !isArchived ? (
						<div className="flex flex-wrap gap-2 pt-2">
							{article.status !== 'published' ? (
								<Button
									type="button"
									variant="secondary"
									onClick={() => onQuickStatus('published')}
									disabled={busy}
								>
									<RiGlobalLine />
									Publish
								</Button>
							) : (
								<Button
									type="button"
									variant="secondary"
									onClick={() => onQuickStatus('draft')}
									disabled={busy}
								>
									<RiDraftLine />
									Set draft
								</Button>
							)}
							<Button type="button" variant="outline" onClick={onArchive} disabled={busy}>
								<RiArchiveLine />
								Archive
							</Button>
						</div>
					) : null}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Taxonomy</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<FormField
						id="article-category"
						label="Category"
						type="select"
						clearable
						placeholder="No category"
						options={categoryOptions.map((cat) => ({
							value: cat.id,
							label: cat.archived ? cat.name + ' (Archived)' : cat.name
						}))}
						value={values.categoryId}
						onValueChange={(value) => onFieldChange('categoryId', value)}
						disabled={busy}
						error={fieldErrors.categoryId}
					/>
					<FormField
						id="article-tags"
						label="Tags"
						type="checkbox-group"
						emptyMessage="No active tags available."
						options={tagOptions.map((tag) => ({
							value: tag.id,
							label: tag.name,
							badge: tag.archived ? 'Archived' : undefined
						}))}
						value={values.tagIds}
						onValueChange={(value) => onFieldChange('tagIds', value)}
						disabled={busy}
						error={fieldErrors.tagIds}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
