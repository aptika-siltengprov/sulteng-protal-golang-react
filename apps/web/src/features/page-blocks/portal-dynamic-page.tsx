import type { PortalRoute } from '@/components/portal';
import { DynamicComposerPage } from './dynamic-composer-page';
import {
	addDynamicBlock,
	cycleDynamicBlockContent,
	flipSplitDynamicBlock,
	moveDynamicBlock,
	randomizeStoredDynamicPage,
	removeDynamicBlock,
	setDynamicDensity,
	setDynamicTopicMode,
	useDynamicPageStore
} from './store';

interface PortalDynamicPageProps {
	onNavigate: (route: PortalRoute) => void;
}

export function PortalDynamicPage({ onNavigate }: PortalDynamicPageProps) {
	const { page, density, topicMode } = useDynamicPageStore();

	return (
		<DynamicComposerPage
			pageDoc={page}
			density={density}
			topicMode={topicMode}
			onChangeDensity={setDynamicDensity}
			onChangeTopicMode={setDynamicTopicMode}
			onRandomizePage={randomizeStoredDynamicPage}
			onAddBlock={addDynamicBlock}
			onRemoveBlock={removeDynamicBlock}
			onMoveBlock={moveDynamicBlock}
			onCycleBlockContent={cycleDynamicBlockContent}
			onFlipSplitBlock={flipSplitDynamicBlock}
			onNavigate={onNavigate}
		/>
	);
}
