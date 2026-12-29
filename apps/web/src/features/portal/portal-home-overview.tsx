import { PortalEventsHomeBlock } from './events/portal-events-home-block';
import { HomeCivicGatewaysSection } from './home/home-civic-gateways-section';
import { HomeEssentialsSection } from './home/home-essentials-section';
import { HomeNewsMediaSection } from './home/home-news-media-section';
import { HomePriorityServicesSection } from './home/home-priority-services-section';
import type { PortalEvent } from './model.events-data';
import type {
	ActivityPhoto,
	ActivityVideo,
	NewsArticle,
	PortalRoute,
	PublicServiceItem
} from './model.types';

interface PortalHomeOverviewProps {
	events: readonly PortalEvent[];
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
