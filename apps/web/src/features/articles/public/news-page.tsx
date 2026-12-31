import { RiArrowRightUpLine } from '@remixicon/react';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import type { PortalEvent } from '@/features/events';
import type { PortalArticle, PublicArticleCategory } from '../queries';
import { NewsAgendaSection } from './news-agenda-section';
import { NewsPolicyConsultationSection } from './news-policy-consultation-section';

interface PortalNewsPageProps {
	articles: readonly PortalArticle[];
	categories: readonly PublicArticleCategory[];
	activeCategorySlug: string;
	activeTagSlug?: string;
	isArticlesError?: boolean;
	isArticlesLoading?: boolean;
	onRetryArticles?: () => void;
	onCategoryChange: (categorySlug: string) => void;
	onClearTag?: () => void;
	events: readonly PortalEvent[];
	isEventsError: boolean;
	isEventsLoading?: boolean;
	onRetryEvents?: () => void;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (slug: string) => void;
	onOpenEvent: (slug: string) => void;
}

export function PortalNewsPage({
	articles,
	categories,
	activeCategorySlug,
	activeTagSlug,
	isArticlesError,
	isArticlesLoading,
	onRetryArticles,
	onCategoryChange,
	onClearTag,
	events,
	isEventsError,
	isEventsLoading,
	onRetryEvents,
	onNavigate,
	onOpenArticle,
	onOpenEvent
}: PortalNewsPageProps) {
	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 03 · Berita & Partisipasi"
				breadcrumbLabel="Berita & Partisipasi"
				eyebrow="PPID Pelaksana · Konsultasi Kebijakan & Agenda Daerah"
				mutedHeadline="Siaran pers, jadwal, dan uji publik kebijakan."
				primaryHeadline="Ikuti perkembangan resmi sekaligus beri masukan atas Raperda."
				description="Informasi resmi perangkat daerah, jam loket pelayanan, agenda pelatihan gratis, serta ruang konsultasi publik terbuka sebelum peraturan daerah ditetapkan."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => onNavigate('/acara')}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Kalender &amp; Acara Daerah</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => onNavigate('/media')}
							className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Video &amp; Foto Kegiatan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<NewsAgendaSection
				articles={articles}
				categories={categories}
				activeCategorySlug={activeCategorySlug}
				activeTagSlug={activeTagSlug}
				isArticlesError={isArticlesError}
				isArticlesLoading={isArticlesLoading}
				onRetryArticles={onRetryArticles}
				onCategoryChange={onCategoryChange}
				onClearTag={onClearTag}
				events={events}
				isEventsError={isEventsError}
				isEventsLoading={isEventsLoading}
				onRetryEvents={onRetryEvents}
				onSelectArticle={(article) => onOpenArticle(article.slug)}
				onSelectEvent={onOpenEvent}
				onNavigateEvents={() => onNavigate('/acara')}
			/>
			<NewsPolicyConsultationSection />
		</>
	);
}
