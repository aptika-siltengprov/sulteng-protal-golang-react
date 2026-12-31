import type { PortalEvent } from '@/features/events';
import type { ArticleBlock } from '../model.blocks';
import { FileBlockView, TableBlockView } from './article-data-blocks';
import { ArticleEventBlockView } from './article-event-block';
import { ImageBlockView, ImageCarouselBlockView, ImageGridBlockView } from './article-media-blocks';
import {
	CalloutBlockView,
	DividerBlockView,
	ListBlockView,
	QuoteBlockView,
	TextBlockView
} from './article-text-blocks';
import { VideoBlockView } from './article-video-block';

interface ArticleBlockRendererProps {
	blocks: readonly ArticleBlock[];
	embeddedEvents?: readonly PortalEvent[];
	onOpenLightbox: (imageId: string) => void;
	onOpenEvent?: (eventSlug: string) => void;
	onNavigateEventsIndex?: () => void;
	organizerEmail?: string;
}

export function ArticleBlockRenderer({
	blocks,
	embeddedEvents,
	onOpenLightbox,
	onOpenEvent,
	onNavigateEventsIndex,
	organizerEmail
}: ArticleBlockRendererProps) {
	return (
		<div className="space-y-9 sm:space-y-11" data-testid="article-blocks-container">
			{blocks.map((block) => {
				switch (block.type) {
					case 'text':
						return <TextBlockView key={block.id} block={block} />;
					case 'quote':
						return <QuoteBlockView key={block.id} block={block} />;
					case 'callout':
						return <CalloutBlockView key={block.id} block={block} />;
					case 'list':
						return <ListBlockView key={block.id} block={block} />;
					case 'divider':
						return <DividerBlockView key={block.id} block={block} />;
					case 'image':
						return <ImageBlockView key={block.id} block={block} onOpenLightbox={onOpenLightbox} />;
					case 'image-grid':
						return (
							<ImageGridBlockView key={block.id} block={block} onOpenLightbox={onOpenLightbox} />
						);
					case 'image-carousel':
						return (
							<ImageCarouselBlockView
								key={block.id}
								block={block}
								onOpenLightbox={onOpenLightbox}
							/>
						);
					case 'file':
						return <FileBlockView key={block.id} block={block} />;
					case 'table':
						return <TableBlockView key={block.id} block={block} />;
					case 'video':
						return <VideoBlockView key={block.id} block={block} />;
					case 'event':
						return (
							<ArticleEventBlockView
								key={block.id}
								block={block}
								embeddedEvents={embeddedEvents}
								onOpenEvent={onOpenEvent}
								onNavigateEventsIndex={onNavigateEventsIndex}
								organizerEmail={organizerEmail}
							/>
						);
					default:
						return null;
				}
			})}
		</div>
	);
}
