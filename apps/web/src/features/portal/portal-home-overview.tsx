import type { PortalRoute } from '@/components/portal';
import type { NewsArticle } from '@/features/articles';
import { PortalEventsHomeBlock, type PublicPortalEvent } from '@/features/events';
import type { ActivityPhoto, ActivityVideo } from '@/features/media';
import type { PublicServiceItem } from '@/features/services';
import { HomeCivicGatewaysSection } from './home/home-civic-gateways-section';
import { HomeEssentialsSection } from './home/home-essentials-section';
import { HomeNewsMediaSection } from './home/home-news-media-section';
import { HomePriorityServicesSection } from './home/home-priority-services-section';

interface PortalHomeOverviewProps {
	events: readonly PublicPortalEvent[];
	onNavigate: (route: PortalRoute) => void;
	onSelectService: (service: PublicServiceItem) => void;
	onSelectArticle: (article: NewsArticle) => void;
	onOpenEvent: (eventId: string) => void;
	onOpenMediaVideo: (video: ActivityVideo) => void;
	onOpenMediaPhoto: (photo: ActivityPhoto) => void;
	onOpenComplaintPage: () => void;
}

export function PortalHomeOverview({
	events,
	onNavigate,
	onSelectService,
	onSelectArticle,
	onOpenEvent,
	onOpenMediaVideo,
	onOpenMediaPhoto,
	onOpenComplaintPage
}: PortalHomeOverviewProps) {
	return (
		<>
			<HomeEssentialsSection />
			<HomePriorityServicesSection onNavigate={onNavigate} onSelectService={onSelectService} />
			<HomeCivicGatewaysSection onNavigate={onNavigate} onOpenComplaintPage={onOpenComplaintPage} />
			<PortalEventsHomeBlock events={events} onNavigate={onNavigate} onOpenEvent={onOpenEvent} />
			<HomeNewsMediaSection
				onNavigate={onNavigate}
				onSelectArticle={onSelectArticle}
				onOpenMediaVideo={onOpenMediaVideo}
				onOpenMediaPhoto={onOpenMediaPhoto}
			/>
		</>
	);
}
