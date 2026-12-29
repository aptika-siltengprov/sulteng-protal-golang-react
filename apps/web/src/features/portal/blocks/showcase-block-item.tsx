import { RiAddLine, RiArrowRightUpLine, RiCheckLine } from '@remixicon/react';
import type {
	BlockNewsArticleItem,
	MediaGalleryBlock,
	PageBlock,
	PageBlockCatalogEntry,
	PageBlockType
} from '../model.page-blocks-data';
import type { PortalRoute } from '../model.types';
import { renderSinglePageBlock } from './dynamic-page-block-renderer';

interface ShowcaseBlockItemProps {
	meta: PageBlockCatalogEntry;
	block: PageBlock;
	sourceTopicLabel: string;
	totalBlockCount: number;
	isAdded: boolean;
	onAddBlock: (type: PageBlockType) => void;
	onNavigate: (route: PortalRoute) => void;
	onOpenLightbox: (item: MediaGalleryBlock['items'][number]) => void;
	onOpenArticle: (article: BlockNewsArticleItem) => void;
}

export function ShowcaseBlockItem({
	meta,
	block,
	sourceTopicLabel,
	totalBlockCount,
	isAdded,
	onAddBlock,
	onNavigate,
	onOpenLightbox,
	onOpenArticle
}: ShowcaseBlockItemProps) {
	return (
		<div
			id={`catalog-${meta.type}`}
			data-showcase-block-type={meta.type}
			className="scroll-mt-20 border-b border-white/20"
		>
			<div className="border-b border-white/10 bg-[#131316]">
				<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center lg:px-10">
					<div className="min-w-0 space-y-1">
						<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
							<span className="font-semibold text-[#FF4D24] tabular-nums">
								Blok {meta.index} / {totalBlockCount}
							</span>
							<span aria-hidden="true">·</span>
							<span className="text-[#F4F4F0]">{meta.category}</span>
							<span aria-hidden="true">·</span>
							<span>{meta.type}</span>
							<span aria-hidden="true">·</span>
							<span className="text-[#71717A]">Contoh: {sourceTopicLabel}</span>
						</div>
						<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
							<h2 className="font-display text-lg font-bold text-[#F4F4F0]">{meta.name}</h2>
							<p className="text-xs text-[#A1A1AA]">{meta.summary}</p>
						</div>
					</div>

					<div className="flex shrink-0 items-center gap-2">
						<button
							type="button"
							onClick={() => onAddBlock(meta.type)}
							aria-label={`Tambahkan blok ${meta.name} ke halaman dinamis`}
							className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
								isAdded
									? 'bg-[#FF4D24] text-[#0B0B0C]'
									: 'border border-white/15 bg-[#0B0B0C] text-[#F4F4F0] hover:border-[#FF4D24] hover:text-[#FF4D24]'
							}`}
						>
							{isAdded ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Ditambahkan ke Halaman</span>
								</>
							) : (
								<>
									<RiAddLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Tambahkan ke Halaman</span>
								</>
							)}
						</button>

						{isAdded && (
							<button
								type="button"
								onClick={() => onNavigate('/halaman')}
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 bg-[#F4F4F0] px-3 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
							>
								<span>Lihat</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						)}
					</div>
				</div>
			</div>

			<div>{renderSinglePageBlock(block, onNavigate, onOpenLightbox, 'h2', onOpenArticle)}</div>
		</div>
	);
}
