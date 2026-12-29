import { usePortal } from './portal-context';
import { PortalHeroSection } from './portal-hero-section';
import { PortalHomeOverview } from './portal-home-overview';

export function PortalHomePage() {
	const {
		handleSelectSearchResult,
		navigate,
		goToRequestForm,
		openModal,
		openArticle,
		openMediaVideo,
		openMediaPhoto
	} = usePortal();

	return (
		<>
			<PortalHeroSection
				onSelectSearchResult={handleSelectSearchResult}
				onNavigate={navigate}
				onOpenComplaintPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>
			<PortalHomeOverview
				onNavigate={navigate}
				onSelectService={(service) => openModal({ kind: 'service', data: service })}
				onSelectArticle={(article) => openArticle(article.id)}
				onOpenMediaVideo={openMediaVideo}
				onOpenMediaPhoto={openMediaPhoto}
				onOpenComplaintPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>
		</>
	);
}
