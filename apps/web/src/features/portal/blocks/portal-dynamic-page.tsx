import { usePortal } from '../portal-context';
import { DynamicComposerPage } from './dynamic-composer-page';

export function PortalDynamicPage() {
	const {
		dynamicPage,
		dynamicDensity,
		dynamicTopicMode,
		setDynamicDensity,
		setDynamicTopicMode,
		randomizeDynamicPage,
		addDynamicBlock,
		removeDynamicBlock,
		moveDynamicBlock,
		cycleDynamicBlockContent,
		flipSplitDynamicBlock,
		navigate
	} = usePortal();

	return (
		<DynamicComposerPage
			pageDoc={dynamicPage}
			density={dynamicDensity}
			topicMode={dynamicTopicMode}
			onChangeDensity={setDynamicDensity}
			onChangeTopicMode={setDynamicTopicMode}
			onRandomizePage={randomizeDynamicPage}
			onAddBlock={addDynamicBlock}
			onRemoveBlock={removeDynamicBlock}
			onMoveBlock={moveDynamicBlock}
			onCycleBlockContent={cycleDynamicBlockContent}
			onFlipSplitBlock={flipSplitDynamicBlock}
			onNavigate={(route) => navigate(route)}
		/>
	);
}
