import { usePortal } from '../portal-context';
import { AllBlocksShowcasePage } from './all-blocks-showcase-page';

export function PortalAllBlocksPage() {
	const { dynamicPage, navigate, addDynamicBlock, randomizeDynamicPage } = usePortal();

	return (
		<AllBlocksShowcasePage
			activeDynamicBlockCount={dynamicPage.blocks.length}
			onNavigate={(route) => navigate(route)}
			onAddBlockToDynamicPage={addDynamicBlock}
			onRandomizeAndOpenDynamicPage={() => {
				randomizeDynamicPage();
				navigate('/halaman');
			}}
		/>
	);
}
