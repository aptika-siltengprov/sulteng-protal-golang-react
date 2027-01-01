export type MediaOrientation = 'landscape' | 'portrait' | 'square';

export type ImageAspectRatio = '16/9' | '4/3' | '3/2' | '3/4' | '4/5' | '9/16' | '1/1';

export interface ArticleMediaImage {
	id: string;
	src: string;
	alt: string;
	title?: string;
	orientation: MediaOrientation;
	aspectRatio?: ImageAspectRatio;
	figureLabel?: string;
	caption?: string;
	credit?: string;
}

export interface ArticleTextBlock {
	id: string;
	type: 'text';
	indexLabel?: string;
	heading?: string;
	headingLevel?: 2 | 3;
	lead?: boolean;
	dropCap?: boolean;
	content: string;
}

export interface ArticleQuoteBlock {
	id: string;
	type: 'quote';
	quote: string;
	speaker: string;
	role: string;
	institution?: string;
}

export interface ArticleCalloutBlock {
	id: string;
	type: 'callout';
	tone: 'info' | 'notice' | 'legal';
	eyebrow: string;
	title: string;
	body: string;
	items?: string[];
}

export interface ArticleListBlock {
	id: string;
	type: 'list';
	title?: string;
	ordered?: boolean;
	items: Array<{
		label?: string;
		text: string;
	}>;
}

export interface ArticleImageBlock {
	id: string;
	type: 'image';
	image: ArticleMediaImage;
	layout?: 'standard' | 'wide' | 'split-portrait';
	hideText?: boolean;
}

export type ImageGridLayout = 'auto' | 'grid-2' | 'grid-3' | 'grid-4' | 'grid-5' | 'grid-6';

export interface ArticleImageGridBlock {
	id: string;
	type: 'image-grid';
	title?: string;
	subtitle?: string;
	caption?: string;
	layout?: ImageGridLayout;
	items: ArticleMediaImage[];
}

export interface ArticleImageCarouselBlock {
	id: string;
	type: 'image-carousel';
	title?: string;
	subtitle?: string;
	slides: ArticleMediaImage[];
}

export type AttachmentFormat = 'PDF' | 'XLSX' | 'CSV' | 'DOCX' | 'ZIP';

export interface ArticleAttachmentFile {
	id: string;
	code: string;
	title: string;
	format: AttachmentFormat;
	sizeLabel: string;
	updatedAt: string;
	unit: string;
	summary: string;
	downloadFilename: string;
	downloadContent?: string;
	downloadUrl?: string;
}

export interface ArticleFileBlock {
	id: string;
	type: 'file';
	title?: string;
	subtitle?: string;
	files: ArticleAttachmentFile[];
}

export interface ArticleTableColumn {
	key: string;
	label: string;
	align?: 'left' | 'right' | 'center';
	numeric?: boolean;
}

export interface ArticleTableBlock {
	id: string;
	type: 'table';
	title: string;
	subtitle?: string;
	columns: ArticleTableColumn[];
	rows: Array<Record<string, string>>;
	footerRow?: Record<string, string>;
	sourceNote?: string;
	downloadableCsvName?: string;
}

export type VideoSourceType = 'youtube' | 'embed' | 'native';

export interface ArticleVideoChapter {
	timeLabel: string;
	title: string;
}

export interface ArticleVideoBlock {
	id: string;
	type: 'video';
	title: string;
	caption: string;
	sourceType: VideoSourceType;
	url: string;
	orientation: 'landscape' | 'portrait';
	durationLabel?: string;
	credit?: string;
	poster: string;
	posterAlt: string;
	chapters?: ArticleVideoChapter[];
	transcript?: string;
}

export interface ArticleDividerBlock {
	id: string;
	type: 'divider';
	label?: string;
}

export interface ArticleEventBlock {
	id: string;
	type: 'event';
	title?: string;
	subtitle?: string;
	layout?: 'featured' | 'compact';
	eventIds: string[];
}

export type ArticleBlock =
	| ArticleTextBlock
	| ArticleQuoteBlock
	| ArticleCalloutBlock
	| ArticleListBlock
	| ArticleImageBlock
	| ArticleImageGridBlock
	| ArticleImageCarouselBlock
	| ArticleFileBlock
	| ArticleTableBlock
	| ArticleVideoBlock
	| ArticleEventBlock
	| ArticleDividerBlock;

export {
	buildArticleLightboxImages,
	buildTableCsv,
	collectArticleLightboxImages,
	extractArticleOutline,
	extractVimeoId,
	extractYouTubeInfo,
	getArticleBlockStats,
	getOrientationLabel,
	parseVideoEmbed,
	resolveArticleSlugFromPath,
	resolveAspectRatioClass,
	resolveImageGridVariant,
	shouldShowImageText,
	stepCarouselIndex,
	type ArticleBlockStats,
	type ArticleLightboxHeroInput,
	type ArticleOutlineItem,
	type ParsedVideoEmbed
} from './model.blocks-view';
