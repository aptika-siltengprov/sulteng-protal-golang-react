import type { PortalRoute } from '@/components/portal';
import { AllBlocksShowcasePage } from './all-blocks-showcase-page';
import { addDynamicBlock, randomizeStoredDynamicPage, useDynamicPageStore } from './store';

interface PortalAllBlocksPageProps {
	onNavigate: (route: PortalRoute) => void;
}

export function PortalAllBlocksPage({ onNavigate }: PortalAllBlocksPageProps) {
	const { page } = useDynamicPageStore();

	return (
		<AllBlocksShowcasePage
			activeDynamicBlockCount={page.blocks.length}
			onNavigate={onNavigate}
			onAddBlockToDynamicPage={addDynamicBlock}
			onRandomizeAndOpenDynamicPage={() => {
				randomizeStoredDynamicPage();
				onNavigate('/halaman');
			}}
		/>
	);
}
