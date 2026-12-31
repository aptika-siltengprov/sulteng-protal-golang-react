import type { PortalRoute } from '@/components/portal';
import type { PortalArticle } from '@/features/articles';
import { PortalEventsHomeBlock, type PortalEvent } from '@/features/events';
import type { ActivityPhoto, ActivityVideo } from '@/features/media';
import type { PublicServiceItem } from '@/features/services';
import { HomeCivicGatewaysSection } from './home/home-civic-gateways-section';
import { HomeEssentialsSection } from './home/home-essentials-section';
import { HomeNewsMediaSection } from './home/home-news-media-section';
import { HomePriorityServicesSection } from './home/home-priority-services-section';

interface PortalHomeOverviewProps {
	articles: readonly PortalArticle[];
	isArticlesError?: boolean;
	isArticlesLoading?: boolean;
	onRetryArticles?: () => void;
	events: readonly PortalEvent[];
	totalEvents: number;
	isEventsError: boolean;
	isEventsLoading?: boolean;
	onRetryEvents?: () => void;
	onNavigate: (route: PortalRoute) => void;
	onSelectService: (service: PublicServiceItem) => void;
	onSelectArticle: (article: PortalArticle) => void;
	onOpenEvent: (eventId: string) => void;
	onOpenMediaVideo: (video: ActivityVideo) => void;
	onOpenMediaPhoto: (photo: ActivityPhoto) => void;
	onOpenComplaintPage: () => void;
}

export function PortalHomeOverview({
	articles,
	isArticlesError,
	isArticlesLoading,
	onRetryArticles,
	events,
	totalEvents,
	isEventsError,
	isEventsLoading,
	onRetryEvents,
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
			<PortalEventsHomeBlock
				events={events}
				totalItems={totalEvents}
				isError={isEventsError}
				isLoading={isEventsLoading}
				onRetry={onRetryEvents}
				onNavigate={onNavigate}
				onOpenEvent={onOpenEvent}
			/>
			<HomeNewsMediaSection
				articles={articles}
				isArticlesError={isArticlesError}
				isArticlesLoading={isArticlesLoading}
				onRetryArticles={onRetryArticles}
				onNavigate={onNavigate}
				onSelectArticle={onSelectArticle}
				onOpenMediaVideo={onOpenMediaVideo}
				onOpenMediaPhoto={onOpenMediaPhoto}
			/>
		</>
	);
}
