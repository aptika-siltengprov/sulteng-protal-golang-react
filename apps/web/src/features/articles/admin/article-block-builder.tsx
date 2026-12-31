import {
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiCalendarEventLine,
	RiDeleteBinLine,
	RiDoubleQuotesL,
	RiFileCopyLine,
	RiFileDownloadLine,
	RiGalleryLine,
	RiImageLine,
	RiInformationLine,
	RiListUnordered,
	RiParagraph,
	RiSeparator,
	RiSlideshowLine,
	RiTableLine,
	RiVideoLine
} from '@remixicon/react';
import { useState, type ComponentType } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	createArticleBlock,
	duplicateArticleBlock,
	isDataBlock,
	isEditorialBlock,
	isMediaBlock,
	type ArticleBlockType,
	type EditableArticleBlock
} from '../model';
import { DataBlockEditor } from './article-data-block-editors';
import { EditorialBlockEditor, type BlockFieldErrors } from './article-editorial-block-editors';
import { MediaBlockEditor } from './article-media-block-editors';

interface PaletteItem {
	type: ArticleBlockType;
	label: string;
	icon: ComponentType<{ className?: string }>;
}

const PALETTE_GROUPS: Array<{ title: string; items: PaletteItem[] }> = [
	{
		title: 'Editorial',
		items: [
			{ type: 'text', label: 'Text', icon: RiParagraph },
			{ type: 'quote', label: 'Quote', icon: RiDoubleQuotesL },
			{ type: 'callout', label: 'Callout', icon: RiInformationLine },
			{ type: 'list', label: 'List', icon: RiListUnordered },
			{ type: 'divider', label: 'Divider', icon: RiSeparator }
		]
	},
	{
		title: 'Media',
		items: [
			{ type: 'image', label: 'Image', icon: RiImageLine },
			{ type: 'image-grid', label: 'Image Grid', icon: RiGalleryLine },
			{ type: 'image-carousel', label: 'Image Carousel', icon: RiSlideshowLine },
			{ type: 'video', label: 'Video', icon: RiVideoLine }
		]
	},
	{
		title: 'Data & Embeds',
		items: [
			{ type: 'file', label: 'File', icon: RiFileDownloadLine },
			{ type: 'table', label: 'Table', icon: RiTableLine },
			{ type: 'event', label: 'Event', icon: RiCalendarEventLine }
		]
	}
];

const BLOCK_TYPE_LABELS: Record<string, string> = Object.fromEntries(
	PALETTE_GROUPS.flatMap((group) => group.items.map((item) => [item.type, item.label]))
);

function getBlockSummary(block: EditableArticleBlock): string {
	if (isMediaBlock(block)) {
		switch (block.type) {
			case 'image':
				return block.image.title?.trim() || block.image.alt.trim() || 'Empty image';
			case 'image-grid':
				return (
					block.title?.trim() || `${block.items.length} image${block.items.length === 1 ? '' : 's'}`
				);
			case 'image-carousel':
				return (
					block.title?.trim() ||
					`${block.slides.length} slide${block.slides.length === 1 ? '' : 's'}`
				);
			case 'video':
				return block.title.trim() || block.url.trim() || 'Empty video';
		}
	}
	if (isDataBlock(block)) {
		switch (block.type) {
			case 'file':
				return (
					block.title?.trim() || `${block.files.length} file${block.files.length === 1 ? '' : 's'}`
				);
			case 'table':
				return (
					block.title.trim() || `${block.rows.length} row${block.rows.length === 1 ? '' : 's'}`
				);
			case 'event':
				return (
					block.title?.trim() ||
					`${block.eventIds.length} event${block.eventIds.length === 1 ? '' : 's'}`
				);
		}
	}
	if (!isEditorialBlock(block)) {
		return 'Block configuration';
	}
	switch (block.type) {
		case 'text':
			return (
				block.heading?.trim() ||
				block.paragraphs.find((p) => p.trim())?.slice(0, 48) ||
				'Empty text block'
			);
		case 'quote':
			return block.speaker.trim() || block.quote.trim().slice(0, 48) || 'Empty quote';
		case 'callout':
			return block.title.trim() || block.eyebrow.trim() || 'Empty callout';
		case 'list':
			return (
				block.title?.trim() || `${block.items.length} item${block.items.length === 1 ? '' : 's'}`
			);
		case 'divider':
			return block.label?.trim() || 'Section break';
	}
}

function PaletteButton({
	item,
	disabled,
	onAdd
}: {
	item: PaletteItem;
	disabled: boolean;
	onAdd: (type: ArticleBlockType) => void;
}) {
	const Icon = item.icon;
	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			disabled={disabled}
			onClick={() => onAdd(item.type)}
		>
			<Icon />
			{item.label}
		</Button>
	);
}

function BlockCardItem({
	block,
	index,
	total,
	isOpen,
	disabled,
	errors,
	client,
	onSessionExpired,
	onOpenChange,
	onMoveUp,
	onMoveDown,
	onDuplicate,
	onDelete,
	onUpdate
}: {
	block: EditableArticleBlock;
	index: number;
	total: number;
	isOpen: boolean;
	disabled: boolean;
	errors?: BlockFieldErrors;
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
	onOpenChange: (open: boolean) => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	onDuplicate: () => void;
	onDelete: () => void;
	onUpdate: (next: EditableArticleBlock) => void;
}) {
	const hasErrors = Boolean(errors && Object.keys(errors).length > 0);
	const label = BLOCK_TYPE_LABELS[block.type] ?? block.type;

	return (
		<Collapsible open={isOpen} onOpenChange={onOpenChange} className="bg-card rounded-lg border">
			<div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
				<CollapsibleTrigger className="flex min-w-0 flex-1 items-center gap-2 text-left">
					<Badge variant="secondary">{label}</Badge>
					<span className="truncate text-sm font-medium">{getBlockSummary(block)}</span>
					{hasErrors ? <Badge variant="destructive">Incomplete</Badge> : null}
				</CollapsibleTrigger>
				<div className="flex items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Move block up"
						disabled={disabled || index === 0}
						onClick={onMoveUp}
					>
						<RiArrowUpSLine />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Move block down"
						disabled={disabled || index === total - 1}
						onClick={onMoveDown}
					>
						<RiArrowDownSLine />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Duplicate block"
						disabled={disabled}
						onClick={onDuplicate}
					>
						<RiFileCopyLine />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Delete block"
						disabled={disabled}
						onClick={onDelete}
					>
						<RiDeleteBinLine />
					</Button>
				</div>
			</div>
			<CollapsibleContent className="p-4">
				{isEditorialBlock(block) ? (
					<EditorialBlockEditor
						block={block}
						disabled={disabled}
						errors={errors}
						onChange={onUpdate}
					/>
				) : isMediaBlock(block) ? (
					<MediaBlockEditor
						block={block}
						disabled={disabled}
						errors={errors}
						client={client}
						onSessionExpired={onSessionExpired}
						onChange={onUpdate}
					/>
				) : isDataBlock(block) ? (
					<DataBlockEditor
						block={block}
						disabled={disabled}
						errors={errors}
						client={client}
						onSessionExpired={onSessionExpired}
						onChange={onUpdate}
					/>
				) : (
					<p className="text-muted-foreground text-sm">
						Editor for <strong>{label}</strong> is being added.
					</p>
				)}
			</CollapsibleContent>
		</Collapsible>
	);
}

export interface ArticleBlockBuilderProps {
	blocks: readonly EditableArticleBlock[];
	onChange: (blocks: EditableArticleBlock[]) => void;
	blockErrors?: Record<number, BlockFieldErrors>;
	disabled?: boolean;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

export function ArticleBlockBuilder({
	blocks,
	onChange,
	blockErrors = {},
	disabled = false,
	client = defaultApiClient,
	onSessionExpired
}: ArticleBlockBuilderProps) {
	const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

	const handleAddBlock = (type: ArticleBlockType) => {
		const nextBlock = createArticleBlock(type);
		onChange([...blocks, nextBlock]);
	};

	const handleUpdateBlock = (index: number, nextBlock: EditableArticleBlock) => {
		const next = [...blocks];
		next[index] = nextBlock;
		onChange(next);
	};

	const handleMove = (index: number, delta: -1 | 1) => {
		const target = index + delta;
		if (target < 0 || target >= blocks.length) return;
		const next = [...blocks];
		const [moved] = next.splice(index, 1);
		if (!moved) return;
		next.splice(target, 0, moved);
		onChange(next);
	};

	const handleDuplicate = (index: number) => {
		const source = blocks[index];
		if (!source) return;
		const copy = duplicateArticleBlock(source);
		const next = [...blocks];
		next.splice(index + 1, 0, copy);
		onChange(next);
	};

	const handleDelete = (index: number) => {
		onChange(blocks.filter((_, i) => i !== index));
	};

	return (
		<div className="space-y-6">
			<div className="bg-muted/30 space-y-4 rounded-lg border p-4">
				<div className="text-sm font-medium">Add block</div>
				<div className="grid gap-4 md:grid-cols-3">
					{PALETTE_GROUPS.map((group) => (
						<div key={group.title} className="space-y-2">
							<div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
								{group.title}
							</div>
							<div className="flex flex-wrap gap-2">
								{group.items.map((item) => (
									<PaletteButton
										key={item.type}
										item={item}
										disabled={disabled}
										onAdd={handleAddBlock}
									/>
								))}
							</div>
						</div>
					))}
				</div>
			</div>

			{blocks.length === 0 ? (
				<div className="text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-sm">
					No blocks added yet. Use the palette above to build structured article content.
				</div>
			) : (
				<div className="space-y-3">
					{blocks.map((block, index) => {
						const errors = blockErrors[index];
						const hasErrors = Boolean(errors && Object.keys(errors).length > 0);
						const isOpen = hasErrors || !collapsedIds[block.id];

						return (
							<BlockCardItem
								key={block.id}
								block={block}
								index={index}
								total={blocks.length}
								isOpen={isOpen}
								disabled={disabled}
								errors={errors}
								client={client}
								onSessionExpired={onSessionExpired}
								onOpenChange={(open) => setCollapsedIds((prev) => ({ ...prev, [block.id]: !open }))}
								onMoveUp={() => handleMove(index, -1)}
								onMoveDown={() => handleMove(index, 1)}
								onDuplicate={() => handleDuplicate(index)}
								onDelete={() => handleDelete(index)}
								onUpdate={(next) => handleUpdateBlock(index, next)}
							/>
						);
					})}
				</div>
			)}
		</div>
	);
}
