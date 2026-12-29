import { RiAddLine, RiShuffleLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import {
	type DynamicPageDensity,
	type DynamicPageDocument,
	summarizePageBlocks
} from '../model.page-blocks';
import type { PageBlockType } from '../model.page-blocks-data';
import type { PortalRoute } from '../model.types';
import { ComposerDrawer } from './composer-drawer';
import { ComposerToolbar } from './composer-toolbar';
import { DynamicPageBlockRenderer } from './dynamic-page-block-renderer';

interface DynamicComposerPageProps {
	pageDoc: DynamicPageDocument;
	density: DynamicPageDensity;
	topicMode: string;
	onChangeDensity: (density: DynamicPageDensity) => void;
	onChangeTopicMode: (mode: string) => void;
	onRandomizePage: (overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => void;
	onAddBlock: (type: PageBlockType) => void;
	onRemoveBlock: (blockId: string) => void;
	onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
	onCycleBlockContent: (blockId: string) => void;
	onFlipSplitBlock: (blockId: string) => void;
	onNavigate: (route: PortalRoute) => void;
}

export function DynamicComposerPage({
	pageDoc,
	density,
	topicMode,
	onChangeDensity,
	onChangeTopicMode,
	onRandomizePage,
	onAddBlock,
	onRemoveBlock,
	onMoveBlock,
	onCycleBlockContent,
	onFlipSplitBlock,
	onNavigate
}: DynamicComposerPageProps) {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [pureBlocksOnly, setPureBlocksOnly] = useState(false);

	const summary = useMemo(() => summarizePageBlocks(pageDoc.blocks), [pageDoc.blocks]);

	return (
		<div data-testid="dynamic-composer-page" className="relative">
			<ComposerToolbar
				pureBlocksOnly={pureBlocksOnly}
				totalBlocks={summary.totalBlocks}
				topicLabel={pageDoc.topicLabel}
				density={density}
				topicMode={topicMode}
				onChangeDensity={onChangeDensity}
				onChangeTopicMode={onChangeTopicMode}
				onRandomizePage={onRandomizePage}
				onOpenDrawer={() => setDrawerOpen(true)}
				onTogglePureBlocksOnly={setPureBlocksOnly}
				onNavigate={onNavigate}
			/>

			{pageDoc.blocks.length === 0 ? (
				<section className="border-b border-white/10 bg-[#0B0B0C]">
					<div className="mx-auto max-w-[1440px] px-6 py-24 text-center lg:px-10">
						<p className="font-mono text-xs text-[#FF4D24]">Kanvas Halaman Kosong</p>
						<h1 className="font-display mt-2 text-2xl font-bold text-[#F4F4F0]">
							Belum ada blok pada halaman dinamis ini
						</h1>
						<p className="mx-auto mt-2 max-w-md text-sm text-[#8E8E95]">
							Acak halaman otomatis atau tambahkan blok dari katalog untuk mulai membangun halaman
							informatif.
						</p>
						<div className="mt-6 flex flex-wrap items-center justify-center gap-3">
							<button
								type="button"
								onClick={() => onRandomizePage()}
								className="inline-flex h-10 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiShuffleLine className="h-4 w-4" aria-hidden="true" />
								<span>Acak Halaman Baru</span>
							</button>
							<button
								type="button"
								onClick={() => setDrawerOpen(true)}
								className="inline-flex h-10 cursor-pointer items-center gap-2 border border-white/15 bg-[#131316] px-5 text-xs font-semibold text-[#F4F4F0] hover:border-[#FF4D24]"
							>
								<RiAddLine className="h-4 w-4" aria-hidden="true" />
								<span>Pilih Blok Manual</span>
							</button>
						</div>
					</div>
				</section>
			) : (
				<DynamicPageBlockRenderer blocks={pageDoc.blocks} onNavigateRoute={onNavigate} />
			)}

			{drawerOpen && (
				<ComposerDrawer
					pageDoc={pageDoc}
					density={density}
					onClose={() => setDrawerOpen(false)}
					onChangeTopicMode={onChangeTopicMode}
					onRandomizePage={onRandomizePage}
					onAddBlock={onAddBlock}
					onRemoveBlock={onRemoveBlock}
					onMoveBlock={onMoveBlock}
					onCycleBlockContent={onCycleBlockContent}
					onFlipSplitBlock={onFlipSplitBlock}
					onNavigate={onNavigate}
				/>
			)}
		</div>
	);
}
