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
				<section className="bg-portal-bg border-b border-white/10">
					<div className="mx-auto max-w-[1440px] px-6 py-24 text-center lg:px-10">
						<p className="text-portal-accent font-mono text-xs">Kanvas Halaman Kosong</p>
						<h1 className="font-display text-portal-fg mt-2 text-2xl font-bold">
							Belum ada blok pada halaman dinamis ini
						</h1>
						<p className="text-portal-muted mx-auto mt-2 max-w-md text-sm">
							Acak halaman otomatis atau tambahkan blok dari katalog untuk mulai membangun halaman
							informatif.
						</p>
						<div className="mt-6 flex flex-wrap items-center justify-center gap-3">
							<button
								type="button"
								onClick={() => onRandomizePage()}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-2 px-5 text-xs font-semibold transition-colors"
							>
								<RiShuffleLine className="h-4 w-4" aria-hidden="true" />
								<span>Acak Halaman Baru</span>
							</button>
							<button
								type="button"
								onClick={() => setDrawerOpen(true)}
								className="bg-portal-elevated text-portal-fg hover:border-portal-accent inline-flex h-10 cursor-pointer items-center gap-2 border border-white/15 px-5 text-xs font-semibold"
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
