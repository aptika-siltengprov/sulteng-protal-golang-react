import { PORTAL_EVENTS } from './model.events-data';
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
		openEvent,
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
				events={PORTAL_EVENTS}
				onNavigate={navigate}
				onSelectService={(service) => openModal({ kind: 'service', data: service })}
				onSelectArticle={(article) => openArticle(article.id)}
				onOpenEvent={openEvent}
				onOpenMediaVideo={openMediaVideo}
				onOpenMediaPhoto={openMediaPhoto}
				onOpenComplaintPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>
		</>
	);
}
