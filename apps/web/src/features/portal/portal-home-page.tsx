import type { PortalNavigateFn } from '@/components/portal';
import type { PortalArticle } from '@/features/articles';
import { PORTAL_EVENTS, type PortalEvent } from '@/features/events';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS } from '@/features/media';
import { PPID_DOCUMENTS } from '@/features/ppid';
import { PUBLIC_SERVICES } from '@/features/services';
import { APBD_SECTORS, JDIH_REGULATIONS, UMKM_PRODUCTS } from '@/features/transparency';
import type { apiClient as defaultApiClient } from '@/lib/api/client';
import type { PortalSearchResult } from './model';
import { PortalHeroSection } from './portal-hero-section';
import { PortalHomeOverview } from './portal-home-overview';

interface PortalHomePageProps {
	apiClient?: typeof defaultApiClient;
	articles: readonly PortalArticle[];
	isArticlesError?: boolean;
	isArticlesLoading?: boolean;
	onRetryArticles?: () => void;
	events: readonly PortalEvent[];
	totalEvents: number;
	isEventsError: boolean;
	isEventsLoading?: boolean;
	onRetryEvents?: () => void;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleSlug: string) => void;
	onOpenEvent: (eventId: string) => void;
}

export function PortalHomePage({
	apiClient,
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
	onOpenArticle,
	onOpenEvent
}: PortalHomePageProps) {
	const goToComplaintPage = () => {
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: { type: 'Pengaduan Layanan Publik (SP4N)' }
		});
	};

	const handleSelectSearchResult = (result: PortalSearchResult) => {
		if (result.type === 'Layanan') {
			const match = PUBLIC_SERVICES.find((item) => item.id === result.id);
			if (match) {
				onNavigate({ to: '/layanan', search: { service: match.id } });
			}
			return;
		}
		if (result.type === 'Acara') {
			const match = PORTAL_EVENTS.find((item) => item.id === result.id);
			if (match) {
				onOpenEvent(match.id);
			} else {
				onNavigate('/acara');
			}
			return;
		}
		if (result.type === 'Regulasi') {
			const match = JDIH_REGULATIONS.find((item) => item.id === result.id);
			if (match) {
				onNavigate({ to: '/transparansi', search: { reg: match.id } });
			}
			return;
		}
		if (result.type === 'APBD') {
			const match = APBD_SECTORS.find((item) => item.id === result.id);
			if (match) {
				onNavigate({ to: '/transparansi', search: { sector: match.id } });
			}
			return;
		}
		if (result.type === 'Pengadaan' || result.type === 'Data') {
			onNavigate({
				to: '/transparansi',
				hash: result.type === 'Pengadaan' ? 'lpse' : 'satu-data'
			});
			return;
		}
		if (result.type === 'Berita') {
			onOpenArticle(result.id);
			return;
		}
		if (result.type === 'PPID') {
			const match = PPID_DOCUMENTS.find((item) => item.id === result.id);
			if (match) {
				onNavigate({ to: '/ppid', search: { doc: match.id } });
			}
			return;
		}
		if (result.type === 'UMKM') {
			const match = UMKM_PRODUCTS.find((item) => item.id === result.id);
			if (match) {
				onNavigate({ to: '/transparansi', search: { umkm: match.id } });
			}
			return;
		}
		if (result.type === 'Media') {
			const videoMatch = ACTIVITY_VIDEOS.find((item) => item.id === result.id);
			if (videoMatch) {
				onNavigate({ to: '/media', search: { video: videoMatch.id } });
				return;
			}
			const photoMatch = ACTIVITY_PHOTOS.find((item) => item.id === result.id);
			if (photoMatch) {
				onNavigate({ to: '/media', search: { photo: photoMatch.id } });
				return;
			}
		}
		if (result.type === 'Profil') {
			onNavigate('/profil');
		}
	};

	return (
		<>
			<PortalHeroSection
				apiClient={apiClient}
				onSelectSearchResult={handleSelectSearchResult}
				onNavigate={onNavigate}
				onOpenComplaintPage={goToComplaintPage}
			/>
			<PortalHomeOverview
				articles={articles}
				isArticlesError={isArticlesError}
				isArticlesLoading={isArticlesLoading}
				onRetryArticles={onRetryArticles}
				events={events}
				totalEvents={totalEvents}
				isEventsError={isEventsError}
				isEventsLoading={isEventsLoading}
				onRetryEvents={onRetryEvents}
				onNavigate={onNavigate}
				onSelectService={(service) =>
					onNavigate({ to: '/layanan', search: { service: service.id } })
				}
				onSelectArticle={(article) => onOpenArticle(article.slug)}
				onOpenEvent={onOpenEvent}
				onOpenMediaVideo={(video) => onNavigate({ to: '/media', search: { video: video.id } })}
				onOpenMediaPhoto={(photo) => onNavigate({ to: '/media', search: { photo: photo.id } })}
				onOpenComplaintPage={goToComplaintPage}
			/>
		</>
	);
}
